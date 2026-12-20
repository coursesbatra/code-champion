import { Component } from "@angular/core";
import { TaskApp } from "./components/task-app/task-app";

/** The root component: it only renders the Task Manager. */
@Component({
  selector: "app-root",
  imports: [TaskApp],
  template: "<app-task-app />",
})
export class App {}
