// CERES Personnel Application — Supabase database + existing Formspree notification.
// Replace the placeholder with the project's public publishable (anon) key.
// NEVER put the service-role key in this file or anywhere in GitHub Pages.

const SUPABASE_FUNCTION_URL =
  "https://iqblzpxvaccmzaxcbfnb.supabase.co/functions/v1/submit-personnel-application";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_A8jZHrZj7E8xqfMDreB6Qg_9XIRZ8kl";
const FORMSPREE_ENDPOINT = "https://formspree.io/f/xeagwveq";

const applicationForm = document.getElementById("application-form");
const submitButton = document.getElementById("submit-button");
const statusMessage = document.getElementById("form-status");

function setStatus(message, kind) {
  if (!statusMessage) return;
  statusMessage.textContent = message;
  statusMessage.dataset.kind = kind || "info";
}

if (applicationForm && submitButton) {
  applicationForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!applicationForm.reportValidity()) return;

    if (!SUPABASE_PUBLISHABLE_KEY || SUPABASE_PUBLISHABLE_KEY === "PASTE_YOUR_SUPABASE_PUBLISHABLE_KEY_HERE") {
      setStatus("The application portal is not fully configured yet. Please try again later.", "error");
      return;
    }
        const form = new FormData(applicationForm);
        if (form.get("fictional_character_confirmation") !== "Confirmed") {
          setStatus("Please confirm that this is a fictional character application.", "error");
          return;
        }

    const payload = {
      character_name: String(form.get("character_full_name") || "").trim(),
      applicant_age: Number(form.get("character_age")),
      contact_email: String(form.get("email") || "").trim(),
      preferred_department: String(form.get("preferred_department") || "").trim(),
      proposed_position: String(form.get("proposed_position") || "").trim() || null,
      background: String(form.get("previous_occupation_education") || "").trim(),
      skills: String(form.get("skills_experience") || "").trim(),
      reason_for_applying: String(form.get("reason_for_applying") || "").trim(),
      additional_information: String(form.get("additional_information") || "").trim() || null,
      fictional_declaration: true
    };

    submitButton.disabled = true;
    submitButton.textContent = "Submitting application…";
    setStatus("Transmitting application to CERES personnel intake…", "info");

    try {
      const response = await fetch(SUPABASE_FUNCTION_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": SUPABASE_PUBLISHABLE_KEY,
          "Authorization": `Bearer ${SUPABASE_PUBLISHABLE_KEY}`
        },
        body: JSON.stringify(payload)
      });

      let result = {};
      try { result = await response.json(); } catch (_) { result = {}; }
      if (!response.ok || !result.success) {
        throw new Error(result.error || `Submission failed (${response.status}).`);
      }

      // Keep Formspree as a secondary email-notification route.
      // A notification failure does not undo the saved database application.
      let notificationSent = false;
      try {
        const emailResponse = await fetch(FORMSPREE_ENDPOINT, {
          method: "POST",
          body: form,
          headers: { "Accept": "application/json" }
        });
        notificationSent = emailResponse.ok;
      } catch (_) { notificationSent = false; }

      applicationForm.reset();
      const reference = result.application_id ? ` Reference: ${result.application_id}` : "";
      if (notificationSent) {
        setStatus(`Application received successfully. It is now awaiting personnel review.${reference}`, "success");
      } else {
        setStatus(`Application received and stored successfully. Email notification could not be confirmed, but your application is in the CERES database.${reference}`, "success");
      }
    } catch (error) {
      console.error("CERES application submission failed:", error);
      setStatus("We could not submit your application. Please try again later. If the problem continues, contact CERES through its public contact channel.", "error");
    } finally {
      submitButton.disabled = false;
      submitButton.innerHTML = 'Submit application <span>→</span>';
    }
  });
}
