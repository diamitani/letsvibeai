import type { AgentSpec, ProjectScope } from './agent-builder';

type Step = { title: string; principle: string; prompt: string };
type Challenge = { label: string; stack: string; finish: string; starter: Omit<AgentSpec,'scope'>; steps: [Step, Step, Step] };

export const projectChallenges: Record<ProjectScope,Challenge> = {
  directory: {
    label: 'Build a directory service', stack: 'Next.js for pages and filters. Start with a small JSON list; add Supabase only when you need saved submissions.',
    finish: 'Show one search with a match, one search with no matches, and one listing detail page.',
    starter: {name:'Local resource directory',goal:'Help independent musicians find a local venue or rehearsal space by category and location.',audience:'An independent musician in one city',method:'Use a small, approved set of listings. Map a searchable index and a detail page. Do not invent listings or contact details.',success:'One search returns the right listing, an unmatched search has a clear empty state, and each result opens its detail page.'},
    steps: [
      {title:'Pick one audience and one kind of listing',principle:'A directory is useful when it helps someone find one thing fast.',prompt:'Help me scope a directory for one audience in one city. Ask for the listing type and source. Define the smallest listing: title, category, area, source and last checked date. Never invent records.'},
      {title:'Build a searchable list and detail page',principle:'Keep the list data separate from the UI so records can change without rewriting pages.',prompt:'Build a searchable directory in Next.js. Start from a JSON file I provide. Add category filters, a listing detail route and a clear no-results state. Tell me which files to run locally; do not connect a database yet.'},
      {title:'Test the search and preserve proof',principle:'Show what happens when the directory cannot answer, not only when it works.',prompt:'Write a checklist for a matching search, no matches, a missing listing URL and a mobile browser. Do not call a case passed until I show the result. Help me record what I fixed.'},
    ],
  },
  portfolio: {
    label: 'Build a portfolio page', stack: 'Static Next.js pages and local project data. Add a database only if you need an editor or multiple authors.',
    finish: 'Show one finished project page with a screenshot or working demo and clear attribution.',
    starter: {name:'A portfolio with proof',goal:'Publish a clear project page that shows a real build, my role and what I learned.',audience:'A reviewer deciding whether to hire or collaborate with me',method:'Use facts and assets I provide. Tell the story as problem, decision, build, evidence and lessons. Do not invent results.',success:'The page has a short project case study, clear attribution and one proof link or screenshot that works.'},
    steps: [
      {title:'Choose the build you can prove',principle:'Proof beats a list of tools. Explain what you did and why it mattered.',prompt:'Interview me about one project: problem, my role, how I built it, tools used, one challenge and evidence that it works. Use my answers only. Mark unsupported claims as missing.'},
      {title:'Build the page around one case study',principle:'A static page is enough when you do not need sign-in or writes.',prompt:'Create a mobile-first Next.js portfolio page with one case study, readable sections, alt text and a proof link. Use only the assets and facts I provide. Keep the data in a local file and give me the run steps.'},
      {title:'Verify the proof without your own login',principle:'A reviewer should be able to open the proof independently.',prompt:'Give me a check for mobile layout, keyboard navigation, working links and a copy of the proof that needs no private login. Ask me for evidence before marking it done.'},
    ],
  },
  storefront: {
    label: 'Build an ecommerce storefront', stack: 'Next.js catalog with local product data first. Only connect hosted checkout in a separately configured payment sandbox.',
    finish: 'Show that a visitor can find a product and review the cart. Say whether checkout was not connected or tested separately.',
    starter: {name:'One-product storefront',goal:'Build a store around a real product and let a shopper review a cart without charging them.',audience:'A first-time shopper',method:'Create a product page, cart and clear delivery description. Keep payment disabled unless a real test-mode provider is configured.',success:'A shopper can add, remove and review an item and see the correct total. No live payment is attempted.'},
    steps: [
      {title:'Choose one real product',principle:'The catalog owns the product facts; the display should not invent a price, stock or delivery policy.',prompt:'Help me list one product using the title, description, price, currency and delivery terms I provide. Identify which facts are still unknown. Do not make up stock, sales or reviews.'},
      {title:'Build the catalog and cart',principle:'Calculate totals from the catalog and quantities, not from what a visitor types into the browser.',prompt:'Build a Next.js product page and cart. Use the catalog as the price source and handle add, remove, quantity and the empty state. Do not add a fake Buy button or accept card data.'},
      {title:'Test the cart and separate payment',principle:'A working cart is not a working checkout. Verify payment in a real provider test environment before saying it works.',prompt:'Give me cart test cases for an item added twice, removed, and invalid quantity. If no test-mode checkout is configured, mark payment not connected and explain what proof is still needed.'},
    ],
  },
  marketplace: {
    label: 'Build a community marketplace', stack: 'Next.js and Supabase for seller accounts, listings and permissions. Add seller onboarding and payouts only after verified payment setup.',
    finish: 'Show one draft becoming visible when published and a second account blocked from editing it. Checkout and payouts are separate milestones.',
    starter: {name:'Community build marketplace',goal:'Help learners publish approved listing pages for their builds. Keep drafts private and do not take payments yet.',audience:'Learners who want to list or browse a build',method:'Model seller, listing and publication status. Show published listings only. Require the owner for edits and publication.',success:'One seller can create and publish their listing, a second seller cannot edit it, and private drafts do not appear in browse.'},
    steps: [
      {title:'Map seller, listing and buyer',principle:'Marketplace ownership matters more than visual polish. A draft and a published listing are different states.',prompt:'Help me draw a small marketplace data model with user, listing and publication state. List who can view, create, edit and publish. Keep buyer accounts, checkout and payouts out of this first prototype.'},
      {title:'Build one publish and browse path',principle:'Verify access in the database as well as the page. Hiding a button does not protect a listing.',prompt:'Create a Next.js browse page and a Supabase-backed seller dashboard. Show public listings only after the owner publishes. Require owner access for editing and show how to test with two accounts. Do not apply a production migration.'},
      {title:'Prove isolation before discussing money',principle:'A listing is not a purchase; fulfillment and seller payouts are separate and must be proven.',prompt:'Give me tests for private draft, publish, unpublish and edit denied for another seller. Record screenshots or links I provide. Keep checkout and payouts labeled unimplemented unless I separately verify them in a provider sandbox.'},
    ],
  },
};
