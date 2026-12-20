import { Breadcrumb } from "../../../../components/Breadcrumb";
import { StatusCodeTable } from "../../components/StatusCodeTable";
import { httpStatusCodes } from "../../data/httpStatusCodes";
import styles from "./StatusCodePage.module.css";

/** Route "/status-code": reference of all common HTTP status codes. */
export function StatusCodePage() {
  return (
    <>
      <Breadcrumb items={[{ label: "Languages", to: "/" }, { label: "HTTP status codes" }]} />

      <header className={styles.header}>
        <h1>HTTP status codes</h1>
        <p>
          Every API response starts with a 3-digit status code. The first digit tells you the kind of answer:
          2xx worked, 3xx look elsewhere, 4xx the request was wrong, 5xx the server failed. Here are the{" "}
          {httpStatusCodes.length} codes you will meet most often.
        </p>
      </header>

      <StatusCodeTable />
    </>
  );
}
