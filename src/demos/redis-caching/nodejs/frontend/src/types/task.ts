export interface Task {
  id: string; // MongoDB ObjectId as text, e.g. "6750c3e2a1b2c3d4e5f60718"
  title: string;
  completed: boolean;
  createdAt: string;
  updatedAt: string; // added by Mongoose timestamps
}

/** The fields a user can create or change. */
export type TaskInput = Pick<Task, "title" | "completed">;

/** Where the API found the data: Redis (HIT), MongoDB (MISS), or MongoDB because Redis is down (BYPASS). */
export type CacheStatus = "HIT" | "MISS" | "BYPASS";

/** How the last read of the list went. */
export interface ReadInfo {
  cache: CacheStatus;
  ms: number;
}
