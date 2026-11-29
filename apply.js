// CERES Personnel Application — native HTML POST to Formspree.
const applicationForm = document.getElementById("application-form");
const submitButton = document.getElementById("submit-button");

if (applicationForm && submitButton) {
  applicationForm.addEventListener("submit", () => {
    // Let the browser submit the form normally. This only prevents accidental
    // repeated clicks while the request is being sent.
    submitButton.disabled = true;
    submitButton.textContent = "Submitting application…";
  });
}
