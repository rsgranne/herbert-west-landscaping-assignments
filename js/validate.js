// https://chnsa.ws/26g
// To use, insert the following in <head>: <script src="/js/validate.js" defer></script>
// The form must be <form name="form" method="" novalidate>, with no onsubmit or onclick: this script runs validate() for you.
// novalidate turns off the browser’s own checks, which point out only one problem at a time, so this script can list them all at once.
function validate() {
  // Get the values from the form fields, ignoring any spaces at the start or end
  const firstName = document.getElementById("first-name").value.trim();
  const lastName = document.getElementById("last-name").value.trim();
  const email = document.getElementById("email").value.trim();
  const subject = document.getElementById("subject").value;
  const message = document.getElementById("message").value.trim();
  const errorMessage = document.getElementById("error_message");

  // Collect every problem, so the visitor can fix them all at once
  const errors = [];

  // Check that the first & last names aren’t blank (any length is fine: Bo & Ng are real names)
  if (firstName === "") {
    errors.push("Please enter your first name.");
  }
  if (lastName === "") {
    errors.push("Please enter your last name.");
  }

  // Check that the email looks like name@example.com: something, an @, something, a dot, something, & no spaces
  if (email === "") {
    errors.push("Please enter your email address.");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Please enter a real email address, like name@example.com.");
  }

  // Check that a subject was picked
  if (subject === "") {
    errors.push("Please pick a subject.");
  }

  // Check that the message isn’t blank
  if (message === "") {
    errors.push("Please give us the details.");
  }

  // If anything is wrong, list every problem above the form, scroll to the list, & stop
  if (errors.length > 0) {
    errorMessage.style.padding = "0 1rem 1rem 0";
    errorMessage.style.color = "red";
    errorMessage.style.fontSize = "1.5rem";
    errorMessage.innerHTML = "<p>Please fix the following:</p><ul><li>" + errors.join("</li><li>") + "</li></ul>";
    errorMessage.scrollIntoView();
    return false;
  }

  // Everything is OK: clear any old problems & show a success message
  errorMessage.innerHTML = "";
  alert("Thank you. Your form has been submitted successfully!");
  return true;
}

// Run validate() when the contact form is submitted, and stop the form if something is wrong
// (because this script is deferred, the form is ready by the time this runs)
const contactForm = document.querySelector('form[name="form"]');
if (contactForm) {
  contactForm.addEventListener('submit', (event) => {
    if (!validate()) {
      event.preventDefault();
    }
  });
}
