import { Link } from "react-router-dom";
import Button from "../components/ui/Button.jsx";

export default function NotFoundPage() {
  return (
    <div className="page">
      <div className="empty-state">
        <strong>Page not found</strong>
        <p>The route you opened does not exist</p>
        <Button as={Link} to="/">
          Go home
        </Button>
      </div>
    </div>
  );
}
