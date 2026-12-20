import { Component, input } from "@angular/core";

export type ButtonVariant = "primary" | "secondary" | "danger";

/**
 * One reusable button for the whole app. It's a real <button>, so type, disabled and (click) just work:
 *   <button appButton variant="danger" (click)="...">Delete</button>
 */
@Component({
  selector: "button[appButton]",
  template: "<ng-content />",
  styleUrl: "./button.css",
  host: { "[class]": "variant()" },
})
export class Button {
  readonly variant = input<ButtonVariant>("primary");
}
