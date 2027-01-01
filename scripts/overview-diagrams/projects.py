"""What each overview image says. One entry per lesson: "<project>/<language>".

nodes: the architecture row, left to right: (icon, name, small text). Two nodes in a list are stacked (a branch).
links: the text on each arrow between the columns.
flows: (label, colour, steps). Keep a step under about 40 characters: it gets two lines.
"|" marks where a long name may break; it is never shown.
"""

USER = ("user", "User", "browser")
LS = ("storage", "localStorage", "in the browser")
PG = ("postgresql", "PostgreSQL", "tasks table")


def crud_api(title, accent, sub, api, check, save, code_title, code, ideas):
    """The CRUD lessons with a React frontend and a backend: same flows, different API."""
    return dict(
        title=title, accent=accent, sub=sub,
        nodes=[USER, ("react", "React", "port 5173"), api, PG if "MongoDB" not in title else ("mongodb", "MongoDB", "tasks collection")],
        links=["clicks", "JSON", save["link"]],
        flows=[
            ("Create", "green", ["POST /api/tasks", check, save["create"], "201 + new task"]),
            ("Read", "blue", ["GET /api/tasks", save["read"], "200 + all tasks"]),
            ("Update", "purple", ["PUT /api/tasks/:id", check, save["update"], "200 + changed task"]),
            ("Delete", "red", ["DELETE /api/tasks/:id", save["delete"], "204, no content"]),
        ],
        code_title=code_title, code=code, ideas=ideas)


def crud_browser(title, accent, sub, nodes, links, flows, code_title, code, ideas):
    return dict(title=title, accent=accent, sub=sub, nodes=nodes, links=links, flows=flows, code_title=code_title, code=code, ideas=ideas)


def auth(title, accent, sub, api, db, check, permission, version):
    return dict(
        title=title, accent=accent, sub=sub,
        nodes=[USER, ("react", "React", "route guards"), api, db],
        links=["clicks", "JWT", "users"],
        flows=[
            ("Login", "green", ["Email + password", "Compare with the bcrypt hash", "Access token + refresh cookie"]),
            ("Protected call", "blue", ["Send the access token", check, permission, "200, or 403"]),
            ("Silent refresh", "purple", ["Token expired: 401", "POST /api/auth/|refresh", "New access token", "Send the request again"]),
            ("Logout", "red", ["POST /api/auth/logout", f"{version} + 1", "Old refresh tokens stop working"]),
        ],
        code_title="Who can do what?",
        code=["user     own dashboard", "manager  + users:read", "admin    + users:delete", "", "401 = we don't know who you are", "403 = we know you, but it's", "      not allowed"],
        ideas=["Passwords are saved only as hashes", "Access token lives in memory", "Refresh token in an httpOnly cookie", "The API checks every permission"])


SQL = dict(link="SQL", create="INSERT the row", read="SELECT all rows", update="UPDATE the row", delete="DELETE the row")
TASK_JSON = ["{", '  "id": 1,', '  "title": "Buy milk",', '  "completed": false,', '  "createdAt": "2026-12-11T…"', "}"]
LS_JSON = ["key:  crud-tasks", "[", "  {", '    "title": "Buy milk",', '    "completed": false', "  }", "]"]

PROJECTS = {
    "crud/react": crud_browser(
        "CRUD Task Manager in React", "React", "Add, show, change and delete tasks. Everything stays in the browser.",
        [USER, ("react", "Components", "form and list"), ("react", "useTasks", "state + CRUD"), LS], ["clicks", "calls", "saves"],
        [("Create", "green", ["Type a title", "Check it isn't empty", "Add to state", "Save the list"]),
         ("Read", "blue", ["Open the page", "Load from localStorage", "Show the list"]),
         ("Update", "purple", ["Edit or tick", "map() replaces one task", "Save the list"]),
         ("Delete", "red", ["Click Delete", "filter() removes it", "Save the list"])],
        "Saved in the browser", LS_JSON,
        ["No backend needed", "Tasks survive a refresh", "One hook holds all the logic", "Easy to swap for an API later"]),
    "crud/angular": crud_browser(
        "CRUD Task Manager in Angular", "Angular", "Signals hold the tasks. An effect saves every change in the browser.",
        [USER, ("angular", "Components", "form and list"), ("angular", "TaskStore", "tasks signal"), LS], ["clicks", "calls", "effect"],
        [("Create", "green", ["Form emits submitted", "store.create()", "The signal changes", "The effect saves"]),
         ("Read", "blue", ["inject(TaskStore)", "Load from localStorage", "@for shows the list"]),
         ("Update", "purple", ["List emits save or toggle", "store.update()", "The effect saves"]),
         ("Delete", "red", ["List emits remove", "store.remove()", "The effect saves"])],
        "Saved in the browser", LS_JSON,
        ["Signals update the screen", "Components only emit events", "One store for the whole app", "The effect saves for you"]),
    "crud/nextjs": crud_browser(
        "CRUD Task Manager in Next.js", "Next.js", "The server sends the first HTML. The browser then loads the saved tasks.",
        [USER, ("nextjs", "Next.js server", "first HTML"), ("react", "TaskApp", "in the browser"), LS], ["opens", "HTML", "saves"],
        [("First load", "blue", ["Server renders “Loading tasks…”", "React hydrates", "Read localStorage", "Show the list"]),
         ("Create", "green", ["createTask()", "taskStore.|setTasks()", "Save and re-render"]),
         ("Update", "purple", ["updateTask()", "map() replaces one task", "Save and re-render"]),
         ("Delete", "red", ["deleteTask()", "filter() removes it", "Save and re-render"])],
        "Server and browser", ["useSyncExternalStore(", "  subscribe,", "  getSnapshot,        // browser", "  getServerSnapshot,  // null", ")"],
        ["The server has no localStorage", "No hydration errors", "One store outside React", "No backend needed"]),
    "crud-fullstack/nextjs": crud_browser(
        "Next.js + PostgreSQL", "PostgreSQL", "One Next.js app has the page and the API.",
        [USER, ("react", "TaskApp", "in the browser"), ("nextjs", "Route handlers", "app/api/tasks"), PG], ["clicks", "fetch", "SQL"],
        [("First load", "blue", ["page.tsx on the server", "SELECT, no fetch needed", "Stream the list"]),
         ("Create", "green", ["POST /api/tasks", "Check the body", "INSERT the row", "201 + new task"]),
         ("Update", "purple", ["PUT /api/tasks/2", "Check id and body", "UPDATE the row", "200 + changed task"]),
         ("Delete", "red", ["DELETE /api/tasks/2", "DELETE the row", "204, no content"])],
        "Folders are URLs", ["src/app/", "  page.tsx           /", "  api/tasks/", "    route.ts         /api/tasks", "    [id]/route.ts    /api/tasks/2"],
        ["One app, one server", "The page reads data directly", "No CORS settings needed", "The service holds all the SQL"]),
    "crud/nodejs": crud_api(
        "CRUD API: React + Express", "Express", "React sends requests. Express checks them and saves tasks in PostgreSQL.",
        ("express", "Express API", "port 8000"), "Check the title", SQL, "One task as JSON", TASK_JSON,
        ["Routes, controller, service", "Bad input stops early with 400", "Safe SQL with parameters", "One error format: { message }"]),
    "crud/java": crud_api(
        "CRUD API: React + Spring Boot", "Spring Boot", "React sends requests. Spring Boot checks them and saves with JPA.",
        ("spring", "Spring Boot", "port 8000"), "@Valid checks the body", dict(SQL, link="JPA", create="repository|.save(task)", update="Change the task, JPA saves", delete="repository|.delete(task)"),
        "One task as JSON", TASK_JSON,
        ["Controller, service, repository", "JPA writes the SQL", "@Valid checks the input", "One error format: { message }"]),
    "crud/python": crud_api(
        "CRUD API: React + FastAPI", "FastAPI", "React sends requests. FastAPI checks them and saves with SQLAlchemy.",
        ("fastapi", "FastAPI", "port 8000"), "Pydantic checks the body", dict(SQL, link="SQLAlchemy", create="db.add() and commit()", read="select(Task)", update="Change fields, commit()", delete="db.delete() and commit()"),
        "One task as JSON", TASK_JSON,
        ["Router, service, model", "Pydantic checks the input", "SQLAlchemy writes the SQL", "One error format: { message }"]),
    "crud-mongodb/nodejs": crud_api(
        "CRUD API: Express + MongoDB", "MongoDB", "Each task is a document. Mongoose checks it before it is saved.",
        ("express", "Express API", "port 8000"), "The schema checks it", dict(link="Mongoose", create="Task.create()", read="Task.find()", update="findByIdAnd|Update()", delete="findByIdAnd|Delete()"),
        "One task document", ["{", '  "_id": "6750c3e2…0718",', '  "title": "Buy milk",', '  "completed": false,', '  "createdAt": "2026-12-11T…",', '  "updatedAt": "2026-12-11T…"', "}"],
        ["No tables to create", "The rules live in the schema", "MongoDB creates the id", "The API sends id, not _id"]),
    "redis-caching/nodejs": dict(
        title="Redis Caching in a CRUD API", accent="Redis", sub="Redis keeps copies of data that is read often, so MongoDB has less work.",
        nodes=[USER, ("react", "React", "port 5173"), ("express", "Express API", "port 8000"), [("redis", "Redis", "copies for 60 seconds"), ("mongodb", "MongoDB", "the real data")]],
        links=["clicks", "JSON", ("1. check first", "2. on a miss")],
        flows=[
            ("Read: hit", "green", ["GET /api/tasks", "Found in Redis", "Return it: X-Cache HIT"]),
            ("Read: miss", "blue", ["Not in Redis", "Read MongoDB", "Save a copy in Redis", "Return it: X-Cache MISS"]),
            ("Create", "purple", ["POST /api/tasks", "Save in MongoDB", "Delete the saved list from Redis"]),
            ("Update, delete", "red", ["PUT or DELETE", "Change MongoDB", "Delete the saved task and list"]),
        ],
        code_title="One key in Redis", code=["key:  tasks:6750c3…0718", "TTL:  60 seconds", "{", '  "title": "Buy milk",', '  "completed": false, …', "}"],
        ideas=["Repeated reads skip MongoDB", "A change shows on the next read", "Old copies expire by themselves", "Works even if Redis is down"]),
    "fashion-store/nodejs": dict(
        title="Fashion Store", accent="Store", sub="Clothes for men, women and kids, with sizes, a bag and orders.",
        nodes=[("user", "Shopper", "browser"), ("react", "React", "shop and bag"), ("express", "Express API", "checks and prices"), ("mongodb", "MongoDB", "products, orders")],
        links=["clicks", "JSON", "Mongoose"],
        flows=[
            ("Filter", "blue", ["Pick size and price order", "The URL changes", "Find and sort in MongoDB", "12 products per page"]),
            ("Add to bag", "green", ["Pick a size", "Check the stock", "Save in localStorage"]),
            ("Order", "purple", ["POST /api/orders", "Read the real prices", "Take the stock", "201 + order page"]),
            ("Sold out", "red", ["Two people, last item", "The first one gets it", "The other one gets 409"]),
        ],
        code_title="Filters live in the URL", code=["/api/products", "  ?category=men", "  &subCategory=shirts", "  &size=M", "  &sort=price-asc"],
        ideas=["Prices come from the server", "Each size has its own stock", "Stock can't go below zero", "Filtered pages can be shared"]),
    "marketplace/nodejs": dict(
        title="Marketplace", accent="Marketplace", sub="An Amazon-style store: variants with prices, filters, reviews and orders.",
        nodes=[("user", "Shopper", "browser"), ("react", "React", "shop and cart"), ("express", "Express API", "checks and prices"), ("mongodb", "MongoDB", "products, reviews")],
        links=["clicks", "JSON", "Mongoose"],
        flows=[
            ("Filter", "blue", ["Pick brand and rating", "The URL changes", "Find and sort in MongoDB", "12 products per page"]),
            ("Pick a variant", "green", ["Choose 8 GB / 256 GB", "The price changes", "Save in the cart"]),
            ("Review", "purple", ["Send stars and text", "Save the review", "Update the average", "Show the new rating"]),
            ("Order", "red", ["POST /api/orders", "Read the real prices", "Take the stock", "201, or 409 if sold out"]),
        ],
        code_title="Filters live in the URL", code=["/api/products", "  ?category=electronics", "  &brand=Zentra,Lumora", "  &minRating=4"],
        ideas=["Each variant has price and stock", "Prices come from the server", "Reviews have their own collection", "The average updates in one step"]),
    "auth-rbac/nodejs": auth("Authentication & RBAC: Express", "Express", "Who are you, and what are you allowed to do?",
        ("express", "Express API", "middleware"), ("mongodb", "MongoDB", "users"), "authenticate: check the JWT", "authorize: check permission", "tokenVersion"),
    "auth-rbac/java": auth("Authentication & RBAC: Spring Boot", "Spring Boot", "Who are you, and what are you allowed to do?",
        ("spring", "Spring Security", "filter chain"), ("postgresql", "PostgreSQL", "users"), "Filter checks the JWT", "Rule checks the permission", "tokenVersion"),
    "auth-rbac/python": auth("Authentication & RBAC: FastAPI", "FastAPI", "Who are you, and what are you allowed to do?",
        ("fastapi", "FastAPI", "dependencies"), ("postgresql", "PostgreSQL", "users"), "get_current_user checks the JWT", "require_permission", "token_version"),
    "tanstack-query/react": dict(
        title="API Calling with TanStack Query", accent="TanStack Query", sub="It fetches and caches API data, and tells your component what is happening.",
        nodes=[USER, ("react", "React", "useQuery()"), ("layers", "TanStack Query", "cache in memory"), ("cloud", "FreeAPI", "meals")],
        links=["clicks", "asks", "fetch"],
        flows=[
            ("First load", "blue", ["Not in the cache", "Request to FreeAPI", "Save in the cache", "Show the recipes"]),
            ("Seen before", "green", ["Under 1 minute old", "Take it from the cache", "No request is sent"]),
            ("Next page", "purple", ["Point at Next", "Load page 2 early", "Click: it shows at once"]),
            ("API is down", "red", ["The request fails", "Try 2 more times", "Message + Try again"]),
        ],
        code_title="A query key", code=["queryKey: [", '  "meals", "page",', "  {", "    page: 2,", '    searchText: "dal"', "  }", "]"],
        ideas=["No useEffect for fetching", "Same key, same cached data", "Retries when a request fails", "Loading and error states included"]),
    "redux-toolkit/react": dict(
        title="Redux Toolkit + TanStack Query", accent="Redux Toolkit", sub="Redux holds what the user chose. TanStack Query holds what the server sent.",
        nodes=[USER, ("react", "React", "products and cart"), [("redux", "Redux Toolkit", "cart and filters"), ("layers", "TanStack Query", "products, FreeAPI")]],
        links=["clicks", ("user choices", "server data")],
        flows=[
            ("Show products", "blue", ["Read page and search from Redux", "Put them in the query key", "Get products from FreeAPI"]),
            ("Search", "purple", ["searchText|Changed()", "Redux: page 1, new text", "The query key changes", "New products load"]),
            ("Add to cart", "green", ["productAdded|ToCart()", "Redux adds one piece", "Header: Cart (1)", "Save in localStorage"]),
            ("Open the cart", "red", ["Ids and quantities from Redux", "Prices from TanStack Query", "Show the total"]),
        ],
        code_title="What is in Redux", code=["cart: {", "  items: [", "    { productId: 1, quantity: 2 }", "  ]", "},", 'productFilters: { page: 1, …', "}"],
        ideas=["Products are never copied to Redux", "No props through many components", "Prices always come from the server", "The cart survives a refresh"]),
    "playwright-testing/react": dict(
        title="Playwright Testing in React", accent="Playwright", sub="Tests use the app like a person does: type, click and check the screen.",
        nodes=[("file", "Test file", "one per operation"), ("playwright", "Playwright", "TaskPage"), ("browser", "Real browsers", "3 engines"), ("react", "Task Manager", "the app")],
        links=["calls", "controls", "opens"],
        flows=[
            ("Create", "green", ["Type “Buy milk”", "Click Add task", "Expect it in the list"]),
            ("Update", "purple", ["Click Edit in that row", "Change the title, Save", "Expect the new title"]),
            ("Delete", "red", ["Click Delete in that row", "Expect it is gone", "Expect the others stay"]),
            ("Refresh", "blue", ["Add tasks", "Reload the page", "Expect the same tasks"]),
        ],
        code_title="A test reads like a story", code=['await taskPage.addTask("Buy milk");', "await page.reload();", "", "// then expect() checks that", "// the task is still there"],
        ideas=["Runs in Chromium, Firefox, WebKit", "TaskPage keeps clicks in one place", "expect() waits for the screen", "Finds bugs before users do"]),
    "micro-frontend/react": dict(
        title="Micro-frontend Shop", accent="Micro-frontend", sub="Three React apps run separately, and the user sees one website.",
        nodes=[USER, ("react", "layout", "port 3000, main app"), [("react", "products", "port 3001"), ("react", "cart", "port 3002")]],
        links=["opens", ("remoteEntry.js", "remoteEntry.js")],
        flows=[
            ("Open the shop", "blue", ["The header shows", "Download products", "Show the products"]),
            ("Add to cart", "green", ["Click Add to cart", "Layout saves the cart", "Header: Cart (1)"]),
            ("Open the cart", "purple", ["Download cart", "Pass items as props", "Show the total"]),
            ("An app is down", "red", ["Products can't load", "RemoteBoundary shows a message", "Header and cart still work"]),
        ],
        code_title="Three apps, one page", code=["localhost:3000   layout", "localhost:3001   products", "localhost:3002   cart", "", "All three share one copy", "of React."],
        ideas=["Each app runs on its own", "Joined by Module Federation", "The layout owns the cart", "One broken app can't stop the rest"]),
    "weather-chatbot/nodejs": dict(
        title="Weather Chatbot in the Terminal", accent="Chatbot", sub="Your first LLM app: one Node.js file that knows the live weather.",
        nodes=[("user", "You", "type a question"), ("nodejs", "index.js", "your code"), [("cloud", "OpenWeather", "live weather"), ("chat", "Groq LLM", "writes the answer")]],
        links=["terminal", ("1. weather", "2. question")],
        flows=[
            ("Weather", "blue", ["“weather in Delhi”", "Get the live weather", "Give it to the LLM", "Friendly answer"]),
            ("Other question", "green", ["“explain React hooks”", "Ask the LLM directly", "Show the answer"]),
            ("Unknown city", "red", ["OpenWeather says 404", "Tell the LLM the reason", "It explains the problem"]),
        ],
        code_title="In the terminal", code=["You> weather in Delhi", "", "AI>  It's 19°C in Delhi", "     right now…"],
        ideas=["Your code picks when to get weather", "The LLM gets real numbers", "It doesn't have to guess", "API keys stay in .env"]),
    "weather-chat/nodejs": dict(
        title="Weather Chat with Tool Calling", accent="Tool Calling", sub="The LLM decides when it needs the weather, and asks your code to get it.",
        nodes=[USER, ("react", "React", "chat"), ("express", "Express API", "runs the tools"), [("chat", "Groq LLM", "decides and answers"), ("cloud", "Open-Meteo", "live weather")]],
        links=["types", "JSON", ("messages", "weather")],
        flows=[
            ("One city", "blue", ["“Weather in Delhi?”", "LLM asks for the tool", "Your code gets the weather", "LLM writes the answer"]),
            ("Two cities", "green", ["“London or Paris?”", "LLM asks twice", "Both run together", "LLM compares them"]),
            ("Unknown city", "red", ["The tool finds no city", "Send the error to the LLM", "It explains and asks again"]),
        ],
        code_title="The LLM asks for a tool", code=["get_current_weather({", '  city: "Delhi"', "})", "", "→ { temperatureC: 18.7,", '    condition: "Overcast", … }'],
        ideas=["The LLM never calls the API itself", "Your code checks the arguments", "Several tools can run together", "The Groq key stays on the server"]),
}
