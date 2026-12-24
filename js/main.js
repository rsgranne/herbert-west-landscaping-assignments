// All of this file, as a Gist: https://chnsa.ws/271
// To use, include <script src="/js/main.js" defer></script> in the <head>.
//
// 1. HTML includes
// 2. Breadcrumbs
// 3. Manager-card filters
// 4. Site search
// 5. Form validation

// ===================================================================
// 1. HTML includes
// ===================================================================

// Just this section, as its own Gist: https://chnsa.ws/25p
// Function to include HTML content below a specified element, ID, or class
function includeHTML(url, targetElement = null) {
  // Fetch the external HTML file
  fetch(url)

    // Check that the file was found, then convert the response from the server into plain text
    .then(response => {
      // A missing file (like a 404) still sends back a response, so stop here with an error
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return response.text();
    })

    // Work with the HTML text after it has been loaded
    .then(data => {
      // Warn if the included file contains a full HTML document (which is usually a mistake when using includeHTML)
      if (data.toLowerCase().includes('<html')) {
        console.warn(`⚠️ Warning: ${url} appears to contain a full HTML document! Make sure it only contains the intended fragment.`);
      }

      // Create a parser that can turn a string of HTML into real HTML elements
      const parser = new DOMParser();

      // Parse the fetched HTML text as an HTML document
      const htmlContent = parser.parseFromString(data, 'text/html');

      // Get only the actual HTML elements inside the fetched file’s <body>
      // This skips whitespace, line breaks, comments, and text nodes
      const includedContent = htmlContent.body.children;

      // Create a temporary container for the included elements
      // This lets us insert everything at once while keeping the correct order
      const fragment = document.createDocumentFragment();

      // Copy each included element into the temporary fragment
      Array.from(includedContent).forEach(node => {
        fragment.appendChild(node.cloneNode(true));
      });

      // If the user provided a target element, selector, ID, or class
      if (targetElement) {
        // If targetElement is a string, use it as a CSS selector
        // Examples: 'main', '#main', '.main'
        //
        // If targetElement is already an element, use it directly
        const targetElementNode = typeof targetElement === 'string'
          ? document.querySelector(targetElement)
          : targetElement;

        // Stop with an error if the target element doesn’t exist on this page
        if (!targetElementNode) {
          console.error(`Target element '${targetElement}' not found.`);
          return;
        }

        // Insert the included content after the target element
        targetElementNode.after(fragment);
      } else {
        // If no target element was provided, find the first element in <body>
        const firstElement = document.body.firstElementChild;

        // Insert the included content before the first element in <body>
        firstElement.before(fragment);
      }
    })

    // Show an error in the console if the file cannot be fetched or inserted
    .catch(error => console.error('Error fetching the file:', error));
}

// To use, include `<script src="/js/main.js" defer></script>` in the `<head>`. `defer` tells the browser to download this file right away but wait to run it until it has finished reading the whole page.
//
// Then place the following near the bottom of your HTML file, just before `</body>`:
//
// <script>
//   document.addEventListener('DOMContentLoaded', () => {
//     includeHTML('/includes/footer.html', 'main');
//   });
// </script>
// <noscript>
//   You cannot see the footer without enabling JavaScript.
// </noscript>
//
// `DOMContentLoaded` fires when the browser has finished reading the page. Deferred scripts like this one always run just before that, so by then `includeHTML` is ready to use.
//
// Replace `/includes/footer.html` & `the footer` in `<noscript>` with the file you want to insert.
//
// Replace `main` with either an element (like `main`), an id (`#main`), or a class (`.main`), & the included file will be placed below it.
//
// `includeHTML` isn’t just for footers: call it as many times as you want, on any page, to include any fragment of HTML anywhere you want.

// ===================================================================
// 2. Breadcrumbs
// ===================================================================

// Just this section, as its own Gist: https://chnsa.ws/25q
// The page also needs <header id="header">, because the breadcrumb is added to the end of it.
// On the home page, use <body class="no-breadcrumb">, because the home page shouldn’t have a breadcrumb.

// Capitalizes the first letter of a word
function capitalizeFirstLetter(string) {
  return string.charAt(0).toUpperCase() + string.slice(1);
}

// Formats a string for breadcrumb display: replaces hyphens, applies title casing (except small words)
function formatBreadcrumbItem(item) {
  return item
    .replace(/-/g, ' ')
    .split(' ')
    .map((word, index) =>
      index === 0 || !['a', 'and', 'or', 'the'].includes(word.toLowerCase())
        ? capitalizeFirstLetter(word)
        : word.toLowerCase()
    )
    .join(' ');
}

// Builds the breadcrumb and appends it to the #header element
function generateBreadcrumb() {
  const currentPath = window.location.pathname;
  const pathParts = currentPath.split('/').filter(Boolean);

  // If the URL ends in index.html, leave it off: /contact/index.html is the same page as /contact/
  if (pathParts.at(-1) === 'index.html') {
    pathParts.pop();
  }

  // Create the <ol> element that will hold breadcrumb items
  const breadcrumbList = document.createElement('ol');
  breadcrumbList.classList.add('breadcrumb');
  breadcrumbList.id = 'breadcrumb-list';

  // "Home" link is always first
  const homeListItem = document.createElement('li');
  homeListItem.classList.add('breadcrumb-item');
  homeListItem.innerHTML = '<a href="/" class="text-decoration-none text-success">Home</a>';
  breadcrumbList.appendChild(homeListItem);

  // Construct breadcrumbs from path parts
  let currentURL = '/';
  pathParts.forEach((part, index) => {
    currentURL += `${part}/`;
    const listItem = document.createElement('li');

    // Remove ".html" if it's the final item
    let label = formatBreadcrumbItem(part);
    if (index === pathParts.length - 1 && label.endsWith('.html')) {
      label = label.replace(/\.html$/, '');
    }

    // If this is the last item, make it the active page, without a link; otherwise, make it a clickable link
    listItem.classList.add('breadcrumb-item');
    if (index === pathParts.length - 1) {
      listItem.textContent = label;
      listItem.classList.add('active');
      listItem.setAttribute('aria-current', 'page');
    } else {
      listItem.innerHTML = `<a href="${currentURL}" class="text-decoration-none text-success">${label}</a>`;
    }

    // Add list item to the breadcrumb list
    breadcrumbList.appendChild(listItem);
  });

  // Create <nav> element that will hold the breadcrumb list with proper ARIA attributes
  const breadcrumbNav = document.createElement('nav');
  breadcrumbNav.setAttribute('aria-label', 'breadcrumb');
  breadcrumbNav.appendChild(breadcrumbList);

  // Create fluid container for the breadcrumb list
  const container = document.createElement('div');
  container.classList.add('container-fluid');
  container.appendChild(breadcrumbNav);

  // Add the breadcrumb list to the header element if #header exists
  const header = document.getElementById('header');
  if (header) {
    header.appendChild(container);
  } else {
    console.warn('⚠️ No #header element found — breadcrumb not inserted.');
  }
}

// Generate breadcrumb unless the <body> has the "no-breadcrumb" class
// (because this script is deferred, the page is ready by the time this runs)
if (!document.body.classList.contains('no-breadcrumb')) {
  generateBreadcrumb();
}

// ===================================================================
// 3. Manager-card filters
// ===================================================================

// Just this section, as its own Gist: https://chnsa.ws/273
// Select all character cards
const characterCards = document.querySelectorAll('.managers > div');

// Store active filter selections
let activeAlignment = 'all';
let activeType = 'all';
let activeEnvironment = 'all';

// Helper function to switch button classes
function updateButtonClasses(buttonGroup, selectedButton) {
  buttonGroup.forEach(button => {
    if (button === selectedButton) {
      button.classList.remove('btn-outline-primary');
      button.classList.add('btn-primary');
    } else {
      button.classList.remove('btn-primary');
      button.classList.add('btn-outline-primary');
    }
  });
}

// Function to filter cards based on the selected filters
function filterCards() {
  characterCards.forEach(card => {
    // Get the card's attributes
    const cardAlignment = card.getAttribute('data-alignment');
    const cardType = card.getAttribute('data-type');
    const cardEnvironment = card.getAttribute('data-environment');

    // Check if the card matches the active filters
    const alignmentMatch = activeAlignment === 'all' || cardAlignment === activeAlignment;
    const typeMatch = activeType === 'all' || cardType === activeType;
    const environmentMatch = activeEnvironment === 'all' || cardEnvironment === activeEnvironment;

    // Apply the filters by toggling a CSS class (avoids layout side-effects)
    if (alignmentMatch && typeMatch && environmentMatch) {
      card.classList.remove('is-hidden');
    } else {
      card.classList.add('is-hidden');
    }
  });
}

// Function to handle button clicks and class switching
function setupFilterButtons(attribute, buttons) {
  buttons.forEach(button => {
    button.addEventListener('click', () => {
      const value = button.getAttribute(attribute);

      // Update the appropriate active filter
      if (attribute === 'data-alignment') activeAlignment = value;
      if (attribute === 'data-type') activeType = value;
      if (attribute === 'data-environment') activeEnvironment = value;

      // Update button classes
      updateButtonClasses(buttons, button);

      // Apply the filters
      filterCards();
    });
  });
}

// Set up event listeners for each filter group
setupFilterButtons('data-alignment', document.querySelectorAll('.filters button[data-alignment]'));
setupFilterButtons('data-type', document.querySelectorAll('.filters button[data-type]'));
setupFilterButtons('data-environment', document.querySelectorAll('.filters button[data-environment]'));

// ===================================================================
// 4. Site search
// ===================================================================

// Just this section, as its own Gist: https://chnsa.ws/277
// Searches every page linked from the site map, using MiniSearch (https://lucaong.github.io/minisearch/).
// The search page needs <input id="q" name="q">, <p id="search-status">, & <ol id="search-results">,
// & it must load MiniSearch in its <head> right before main.js:
// <script src="https://cdn.jsdelivr.net/npm/minisearch@7.3.0/dist/umd/index.js" integrity="sha384-uMzRu8yp+SmVVA08PHq3hURD4jIhQc1QQFICQjvRRyC30+oBdJKZYTQlLGIKCB9u" crossorigin="anonymous" defer></script>
//
// ONLY USE THIS ON A SMALL SITE! Every search downloads every page on the site map.
// That’s fine for a few dozen pages, but it’s a terrible idea for hundreds or thousands.

// The page that links to every page we want to search
const siteMapURL = '/about/site-map.html';

// Gets the address of every page linked from the <main> of the site map
// `async` lets a function use `await`, which waits for something slow (like a download) to finish before going on
async function getPageURLs() {
  const response = await fetch(siteMapURL);
  const html = await response.text();
  const siteMap = new DOMParser().parseFromString(html, 'text/html');

  // Only links that start with / go to pages on this website
  const links = siteMap.querySelectorAll('main a[href^="/"]');

  // Collect each address once, even if the site map links to it more than once
  const urls = [];
  links.forEach(link => {
    const url = link.getAttribute('href');
    if (!urls.includes(url)) {
      urls.push(url);
    }
  });
  return urls;
}

// Downloads one page & returns the parts worth searching: its <title> & the text inside its <main>
async function getPage(url) {
  const response = await fetch(url);

  // If a page is missing, skip it instead of stopping the whole search
  if (!response.ok) {
    console.warn(`⚠️ Couldn’t download ${url}, so search skipped it.`);
    return null;
  }

  const html = await response.text();
  const page = new DOMParser().parseFromString(html, 'text/html');
  const main = page.querySelector('main');

  return {
    id: url,
    url: url,
    // “Seasonal Services :: Herbert West Landscaping” becomes “Seasonal Services”
    title: page.title.replace(' :: Herbert West Landscaping', ''),
    text: main ? main.textContent : ''
  };
}

// Searches for the words after ?q= in the address, like /search/index.html?q=spiders
async function runSearch() {
  const searchBox = document.getElementById('q');
  const status = document.getElementById('search-status');
  const results = document.getElementById('search-results');

  // Get the words after ?q=, & stop if there aren’t any (nobody has searched yet)
  const query = new URLSearchParams(window.location.search).get('q');
  if (!query || query.trim() === '') {
    return;
  }

  // Stop if MiniSearch didn’t load
  if (typeof MiniSearch === 'undefined') {
    status.textContent = 'Sorry, search isn’t working right now.';
    console.error('MiniSearch didn’t load. Check the <script> for it in the <head>.');
    return;
  }

  // Put the words back in the search box, so the visitor can see them & change them
  searchBox.value = query;
  status.textContent = 'Searching…';

  // Download every page on the site map, one after another
  const urls = await getPageURLs();
  const pages = [];
  for (const url of urls) {
    const page = await getPage(url);
    if (page) {
      pages.push(page);
    }
  }

  // Build the index: fields are what MiniSearch searches; storeFields are what it gives back with each result
  const miniSearch = new MiniSearch({
    fields: ['title', 'text'],
    storeFields: ['title', 'url']
  });
  miniSearch.addAll(pages);

  // prefix: “pest” finds “pesticides”
  // fuzzy: “fertlizer” still finds “fertilizer” (0.1 allows 1 typo for every 10 letters, rounded)
  // boost: a match in the title counts twice as much as a match in the text
  const matches = miniSearch.search(query, {
    prefix: true,
    fuzzy: 0.1,
    boost: { title: 2 }
  });

  // Say how many pages matched
  const pageOrPages = matches.length === 1 ? 'page' : 'pages';
  status.textContent = `Found ${matches.length} ${pageOrPages} for “${query}” (out of ${pages.length} pages searched).`;

  // List the matching pages, best match first
  // textContent, never innerHTML: what a visitor types must never become HTML on your page
  matches.forEach(match => {
    const listItem = document.createElement('li');
    const link = document.createElement('a');
    link.href = match.url;
    link.textContent = match.title;
    listItem.appendChild(link);
    results.appendChild(listItem);
  });
}

// Search only on the search page, the only page with #search-results
// (because this script is deferred, the page is ready by the time this runs)
if (document.getElementById('search-results')) {
  runSearch().catch(error => console.error('Search failed:', error));
}

// ===================================================================
// 5. Form validation
// ===================================================================

// Just this section, as its own Gist: https://chnsa.ws/26g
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
