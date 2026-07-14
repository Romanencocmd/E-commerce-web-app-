import { ShoppingBag } from "lucide-react";
import { removeSentenceDots } from "../../utils/removeSentenceDots.js";
import Button from "./Button.jsx";

export default function EmptyState({ action, actionLabel, message, title }) {
  return (
    <div className="empty-state">
      <ShoppingBag aria-hidden="true" />
      <div>
        <strong>{title}</strong>
        <p>{removeSentenceDots(message)}</p>
      </div>
      {action ? (
        <Button type="button" onClick={action}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
