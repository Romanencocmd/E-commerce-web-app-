import { CheckCircle2, Headset, MessageSquareText, Send, ShieldCheck, Truck } from "lucide-react";
import { useState } from "react";
import { submitSupportTicket } from "../api/supportApi.js";
import Button from "../components/ui/Button.jsx";
import CustomSelect from "../components/ui/CustomSelect.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { removeSentenceDots } from "../utils/removeSentenceDots.js";

const categoryOptions = ["Order", "Payment", "Delivery", "Product", "Account", "General"];
const priorityOptions = ["Normal", "High", "Urgent"];

const initialForm = {
  category: "Order",
  email: "",
  message: "",
  name: "",
  priority: "Normal",
  subject: "",
};

export default function SupportPage() {
  const { user } = useAuth();
  const [form, setForm] = useState(() => ({
    ...initialForm,
    email: user?.email || "",
    name: user?.name || "",
  }));
  const [ticket, setTicket] = useState(null);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }));
    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    setError("");

    try {
      const createdTicket = await submitSupportTicket(form);
      setTicket(createdTicket);
      setForm((currentForm) => ({ ...initialForm, email: currentForm.email, name: currentForm.name }));
    } catch (submissionError) {
      setError(submissionError.message || "Support request failed");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="page support-page">
      <div className="section-header">
        <div>
          <p className="eyebrow">Support</p>
          <h1>Customer care</h1>
          <p>Send order, payment, product, or delivery questions to the support queue</p>
        </div>
      </div>

      <div className="support-grid">
        <section className="support-panel" aria-labelledby="support-form-title">
          {ticket ? (
            <div className="support-confirmation" aria-live="polite">
              <CheckCircle2 aria-hidden="true" />
              <div>
                <p className="eyebrow">Ticket opened</p>
                <h2>{ticket.ticket_number}</h2>
                <p>Your request is marked {ticket.status.toLowerCase()}</p>
              </div>
            </div>
          ) : null}

          <form className="support-form" onSubmit={handleSubmit}>
            <div>
              <p className="eyebrow">Message</p>
              <h2 id="support-form-title">Contact support</h2>
            </div>
            <div className="support-form-grid">
              <label className="field">
                Name
                <input
                  value={form.name}
                  onChange={(event) => updateField("name", event.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </label>
              <label className="field">
                Email
                <input
                  type="email"
                  value={form.email}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </label>
              <CustomSelect
                icon={MessageSquareText}
                label="Category"
                onChange={(value) => updateField("category", value)}
                options={categoryOptions}
                value={form.category}
              />
              <CustomSelect
                icon={ShieldCheck}
                label="Priority"
                onChange={(value) => updateField("priority", value)}
                options={priorityOptions}
                value={form.priority}
              />
              <label className="field full-field">
                Subject
                <input
                  value={form.subject}
                  onChange={(event) => updateField("subject", event.target.value)}
                  placeholder="What should we look at?"
                  required
                />
              </label>
              <label className="field full-field">
                Message
                <textarea
                  value={form.message}
                  onChange={(event) => updateField("message", event.target.value)}
                  placeholder="Share the details"
                  required
                  rows={6}
                />
              </label>
            </div>
            {error ? <p className="field-error">{removeSentenceDots(error)}</p> : null}
            <Button icon={Send} type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Sending" : "Send ticket"}
            </Button>
          </form>
        </section>

        <aside className="support-side">
          <div>
            <Headset aria-hidden="true" />
            <strong>Priority desk</strong>
            <span>Support requests are tracked with ticket numbers</span>
          </div>
          <div>
            <ShieldCheck aria-hidden="true" />
            <strong>Payment help</strong>
            <span>Checkout and payment method questions stay linked to your account email</span>
          </div>
          <div>
            <Truck aria-hidden="true" />
            <strong>Delivery care</strong>
            <span>Shipping questions can be routed by order and priority</span>
          </div>
          <div>
            <MessageSquareText aria-hidden="true" />
            <strong>Product guidance</strong>
            <span>Ask about materials, sizing, and collection availability</span>
          </div>
        </aside>
      </div>
    </div>
  );
}
