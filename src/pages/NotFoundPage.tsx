import { Link } from "react-router";
import PageTitle from "../components/PageTitle";

export default function NotFoundPage() {
  return (
    <>
      <PageTitle title="Stránka sa nenašla" />
      <main id="main-content" className="centered-page" tabIndex={-1}>
        <div className="content-column">
          <h1>Stránka sa nenašla</h1>
          <Link className="button button--primary" to="/">
            Podujatia
          </Link>
        </div>
      </main>
    </>
  );
}
