import type { CodingStandard } from "./types";

export const pythonStandard: CodingStandard = {
  id: "python",
  name: "Python + FastAPI",
  kind: "language",
  tagline: "PEP 8 style, type hints everywhere, Pydantic models at the edges.",
  logo: "https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/python/python-original.svg",
  color: "#2563eb",
  tools: [
    { name: "Ruff", purpose: "Very fast linter and formatter (replaces flake8, isort, black)", link: "https://docs.astral.sh/ruff/" },
    { name: "mypy", purpose: "Check type hints", link: "https://mypy-lang.org" },
    { name: "pytest", purpose: "Write and run tests", link: "https://pytest.org" },
  ],
  sections: [
    {
      title: "Style (PEP 8)",
      rules: [
        {
          title: "snake_case for functions and variables, PascalCase for classes",
          why: "This is PEP 8, the style guide every Python developer follows.",
          good: {
            language: "python",
            code: `MAX_TITLE_LENGTH = 200          # constants: UPPER_SNAKE_CASE

class TaskService:              # classes: PascalCase
    def find_by_id(self, task_id: int) -> Task:   # functions: snake_case
        ...`,
          },
          bad: { language: "python", code: `class task_service:\n    def FindById(self, TaskId):\n        ...` },
        },
        {
          title: "Indent with 4 spaces and let a formatter decide the rest",
          why: "Formatting debates disappear: run ruff format and every file looks the same.",
          good: { language: "bash", code: `ruff check . --fix\nruff format .` },
        },
      ],
    },
    {
      title: "Types & models",
      rules: [
        {
          title: "Add type hints to every function",
          why: "Editors autocomplete better, mypy catches mistakes, and FastAPI uses them to validate requests.",
          good: { language: "python", code: `def create_task(title: str, completed: bool = False) -> Task:\n    ...` },
          bad: { language: "python", code: `def create_task(title, completed=False):\n    ...` },
        },
        {
          title: "Use Pydantic models for request and response bodies",
          why: "FastAPI validates input for you and documents the API automatically at /docs.",
          good: {
            language: "python",
            code: `class TaskCreate(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    completed: bool = False

@router.post("", response_model=TaskRead, status_code=201)
def create(task: TaskCreate, db: Session = Depends(get_db)):
    ...`,
          },
          bad: { language: "python", code: `@router.post("")\ndef create(body: dict):\n    title = body["title"]  # no validation` },
        },
        {
          title: "Never use a mutable default argument",
          why: "The default list is created once and shared between calls, so items leak from one call to the next.",
          good: { language: "python", code: `def add_tag(tag: str, tags: list[str] | None = None) -> list[str]:\n    tags = tags or []\n    tags.append(tag)\n    return tags` },
          bad: { language: "python", code: `def add_tag(tag, tags=[]):\n    tags.append(tag)\n    return tags` },
        },
      ],
    },
    {
      title: "Structure & errors",
      rules: [
        {
          title: "Split the app into routers, services, models and schemas",
          why: "Each file has one job, just like routes, services and models in other stacks.",
          good: {
            language: "text",
            code: `app/
├── main.py          # app, CORS, routers
├── config.py        # settings from .env
├── models.py        # SQLAlchemy tables
├── schemas.py       # Pydantic models
├── services/        # database logic
└── routers/         # HTTP endpoints`,
          },
        },
        {
          title: "Raise HTTPException with the right status code",
          why: "FastAPI turns it into a clean JSON error for the client.",
          good: { language: "python", code: `if task is None:\n    raise HTTPException(status_code=404, detail=f"Task {task_id} not found")` },
          bad: { language: "python", code: `if task is None:\n    return {"error": "not found"}  # still sends 200 OK` },
        },
        {
          title: "Never use a bare except",
          why: "It also catches KeyboardInterrupt and hides real bugs. Catch the specific error you expect.",
          good: { language: "python", code: `try:\n    value = int(raw)\nexcept ValueError:\n    raise HTTPException(status_code=400, detail="Not a number")` },
          bad: { language: "python", code: `try:\n    value = int(raw)\nexcept:\n    pass` },
        },
      ],
    },
  ],
};
