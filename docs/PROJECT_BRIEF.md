# PROJECT: CLAIRE LEADER GLOBAL GROUP — OUR HOME TASTE

## Luxury African Spice Storefront & Interactive Quote Estimator

**Version: MVP V1.1 — Approved Luxury Product Assets**

## 1. Role and objective

Act as a Senior Full-Stack Software Engineer, UI/UX Designer, Luxury Brand Creative Director, AWS Cloud Engineer and Application Security Engineer.

Develop a visually exceptional, elegant, modern and fully responsive single-page digital storefront for Claire Leader Global Group, operating under the product identity "Our Home Taste."

The business specializes in African natural spices, fresh herbs, White Pepper from Penja, Cameroon, and Chili Pepper Oil.

Use the architectural principles from the lee-city-revamped project, the functional concept of the supplied CPUT Quote Estimator and the document organization of the supplied CPUT quotation PDF.

The application must allow customers to:

- Discover available products.
- Select multiple products and quantities.
- View a real-time quotation estimate.
- Enter contact information and delivery addresses.
- Generate and download a professional PDF quotation.
- Receive the PDF quotation by email.

The business owner must receive an email notification for each successful quotation request and manually follow up with the customer.

This is a digital storefront and quotation platform, not a full e-commerce application.

## 2. Mandatory technology stack

- Next.js App Router.
- JavaScript and JSX only. Do not use TypeScript.
- Tailwind CSS.
- MongoDB Atlas.
- Mongoose ODM.
- Next.js Route Handlers.
- Amazon SES using AWS SDK for JavaScript v3.
- PDFKit or React PDF.
- Zod for validation.
- Lucide React for icons.
- JavaScript QR code generation library.
- AWS Amplify for hosting.
- AWS Secrets Manager for production secrets.

Use a modular monolithic architecture.

Do not use Resend, Express.js, FastAPI, Python or a separate backend.

## 3. Brand identity and design system

Business name: Claire Leader Global Group.

Product identity: Our Home Taste.

Slogan: The natural taste in our dishes.

Homepage headline: "From African Roots to Your Table."

### Color palette

- Forest Green: #123D29
- Botanical Green: #416B45
- Champagne Gold: #C6A052
- Luxury Ivory: #FBF6EA
- Chili Red: #A62626
- Charcoal: #20221F
- Natural Wood: #A6784C

### Typography

- Headings: Playfair Display or Cormorant Garamond.
- Body text, navigation and forms: Inter.

### Visual direction

Create a luxury African gourmet food brand experience featuring:

- Premium editorial product photography.
- Sophisticated typography.
- Natural wood and botanical elements.
- Elegant gold accents.
- Generous whitespace.
- Subtle animations.
- Refined product cards.
- Warm, premium visual styling.
- Mobile-first responsive design.

Avoid generic e-commerce templates, excessive gradients, unnecessary decorative elements, fictional certifications and fake customer reviews.

## 4. Existing luxury product assets — mandatory usage

Five luxury images have already been generated using the original Claire Leader product packaging as references.

Use these existing images as the primary visual assets of the application.

Do not regenerate, redesign or replace them with generic stock images unless explicitly necessary.

### Asset mapping

1. Source file: Luxury White Pepper and Chili Oil.png

   Destination: public/images/hero/hero-desktop.webp

   Purpose: Main desktop homepage hero banner.

2. Source file: Luxury Penja White Pepper Collection.png

   Destination: public/images/products/penja-white-pepper.webp

   Purpose: Featured White Pepper from Penja product card.

3. Source file: Luxury chili pepper oil portrait.png

   Destination: public/images/products/chili-pepper-oil.webp

   Purpose: Featured Chili Pepper Oil product card.

4. Source file: Jollof Feast with Claire Leader Oils.png

   Destination: public/images/lifestyle/culinary-lifestyle.webp

   Purpose: Brand story, culinary inspiration and lifestyle section.

5. Source file: Luxury Penja Pepper And Chili Oil Box.png

   Destination: public/images/collections/luxury-gift-box.webp

   Purpose: Concept preview of a potential future premium gift collection.

The gift box is a packaging concept and must not be presented as an available product unless approved by the business owner.

Preserve the original full-resolution PNG files separately from the optimized website images.

Optimize images for WebP or AVIF without noticeable quality degradation.

Use accessible descriptive alternative text.

Compare generated product labels against the original product photographs before production publication. The original packaging remains the authoritative reference.

Do not invent new products, certifications, ingredients, package sizes or prices.

## 5. Homepage hero banner — mandatory implementation

Use the existing "Luxury White Pepper and Chili Oil.png" image as the primary homepage hero background.

The image has been specifically composed with:

- White Pepper from Penja and Chili Pepper Oil positioned on the right.
- Dark forest green negative space on the left.
- Golden studio lighting.
- Natural stone and botanical elements.
- Clearly visible product branding.

### Desktop design

Create a full-width luxury hero section below the navigation bar.

Use the supplied wide-format hero image as the main background.

Position the following HTML content in the empty space on the left:

Small brand identifier:

"CLAIRE LEADER GLOBAL GROUP"

Main headline:

"From African Roots to Your Table."

Supporting text:

"Discover the rich flavors of authentic African spices, carefully selected to bring the taste of home to every meal."

Primary CTA:

"Explore Our Products"

Secondary CTA:

"Request a Quote"

The primary button should use champagne gold, while the secondary button should use a refined outlined style.

Maintain excellent contrast with ivory or white typography.

Keep the product labels visible.

Do not position text or navigation buttons over the products.

Do not embed text into the actual background image.

Apply a subtle dark overlay only when necessary for text readability.

Use a hero height of approximately 600–720 pixels on large desktop screens, adjusted according to viewport size and image proportions.

### Tablet design

Maintain the two-sided composition when sufficient horizontal space is available.

Adjust typography, spacing and image position to avoid cropping the products.

### Mobile design

Do not simply crop the wide banner using a centered background image that hides the products.

Use a stacked mobile hero layout:

- Brand headline and CTA buttons.
- Both products clearly displayed.
- Consistent dark forest green background.

If necessary, generate a separate mobile composition using the existing wide hero banner and authentic product photographs as references.

Save the mobile image as:

public/images/hero/hero-mobile.webp

Until a dedicated mobile asset is available, display the original image in a separate responsive media container so both products remain visible.

The mobile design must be intentionally composed rather than a compressed desktop layout.

### Hero performance requirements

- Use Next.js image optimization.
- Prioritize the main above-the-fold hero asset.
- Avoid loading unnecessary desktop and mobile images simultaneously.
- Prevent layout shifts.
- Avoid autoplay videos, excessive animation and rotating hero carousels.

## 6. Website section structure

Create one primary landing page with the following sections.

### 6.1 Navigation

- Original Claire Leader logo.
- Home.
- Our Products.
- Quote Estimator.
- About Us.
- Contact.
- Selected product count.
- Request a Quote button.

Use a responsive sticky header and mobile navigation menu.

All primary navigation links should scroll to their corresponding landing page sections.

### 6.2 Luxury hero

Implement the existing wide hero banner according to Section 5.

### 6.3 Featured product collection

Display a premium two-product collection.

Initial confirmed products:

1. White Pepper from Penja.
2. Chili Pepper Oil.

Use the existing luxury portrait photographs for their respective product cards.

Each product card must include:

- Product photograph.
- Product name.
- Short description.
- Product origin, when verified.
- Size or weight.
- Unit price.
- Availability.
- Quantity controls.
- Add to Quote button.

Allow customers to enlarge product photographs and view additional images through an accessible product gallery.

Only publish owner-approved sizes, prices and product details.

### 6.4 Interactive Quote Estimator

Create the main ordering section using the functional two-column arrangement inspired by the CPUT Quote Estimator.

Desktop:

- Left column: Product catalog and selection controls.
- Right column: Sticky interactive quotation estimator.

Mobile:

- Vertically stacked product selection.
- Quotation estimator below the products.
- Floating View Quote button displaying selected quantity and estimated subtotal.

Display:

- Selected products.
- Product sizes.
- Quantities.
- Unit prices.
- Line-item amounts.
- Number of selected items.
- Estimated product subtotal.
- Delivery fees, if configured.
- Applicable taxes, if configured.
- Total estimate when all applicable amounts are known.

Update calculations immediately when quantities change.

Include removal controls and a Clear Selection button.

Persist product selections during a browser refresh without storing unnecessary personal information locally.

Clearly identify unconfirmed delivery costs and taxes.

### 6.5 Culinary inspiration section

Use the existing "Jollof Feast with Claire Leader Oils.png" photograph.

Create an editorial section featuring authentic African cuisine and the Claire Leader products.

Suggested heading:

"Bring the Taste of Home to Every Meal."

Describe culinary uses such as rice dishes, grilled meats, vegetables, soups and traditional meals.

Do not make unverified medical or nutritional claims.

### 6.6 Luxury gift collection concept

Use the existing green and gold gift-box image only as an optional future product concept.

Suggested heading:

"A Taste Worth Sharing."

Do not provide pricing, availability or Add to Quote functionality unless the owner confirms that the gift box is available.

This section may remain disabled for the initial public launch.

### 6.7 Our Story

Introduce Claire Leader Global Group as a family-owned business celebrating African culinary heritage.

Use verified business information only.

### 6.8 How It Works

Explain the customer journey in four steps:

1. Discover and select products.
2. Generate a quotation.
3. Download or receive the PDF by email.
4. Wait for the business owner to confirm payment and delivery.

### 6.9 Contact and footer

Include:

- Business logo.
- Phone and WhatsApp: +1 240-353-0958, subject to owner confirmation.
- Configurable business email.
- Product navigation.
- Accepted payment methods.
- Privacy policy.
- Quotation terms.
- Copyright information.

## 7. Customer quotation form

Integrate the form directly inside the Quote Estimator.

Required information:

- Full name.
- Email address.
- Street address.
- City.
- State.
- ZIP code.

Optional information:

- Phone number.
- Apartment or unit number.
- Delivery instructions.
- Additional comments.
- Preferred payment method.

Accepted payment methods:

- Zelle.
- Cash App.

Include acknowledgement of quotation terms and privacy policy.

Primary button:

"Generate & Download PDF Quote"

Validate input on both the client and server.

Disable submission when required information is missing or no products have been selected.

Do not require registration or customer authentication.

## 8. Quotation processing workflow

When a customer submits a valid quotation request:

1. Validate the submitted data using Zod.
2. Retrieve product records from MongoDB.
3. Verify product variants and quantities.
4. Calculate authoritative prices on the server.
5. Generate a unique quotation reference such as CLG-2027-000001 using the actual quotation year.
6. Save the quotation snapshot in MongoDB.
7. Set quotation status to PENDING_REVIEW.
8. Generate a branded PDF.
9. Email the quotation to the customer through Amazon SES.
10. Notify the business owner through Amazon SES.
11. Provide a secure PDF download.
12. Display a success message and quotation reference.

Implement idempotency to prevent duplicate quotations.

If an email fails, preserve the quotation and PDF download functionality.

Store money in integer cents and display monetary amounts in USD.

## 9. Luxury PDF quotation

Use the supplied CPUT quotation PDF as a structural reference.

Create an original commercial quotation in US Letter format using the Claire Leader visual identity.

Include:

### Header

- Original business logo.
- Claire Leader Global Group.
- Our Home Taste.
- Business contact information.
- Gold separator.
- QUOTATION heading.

### Quotation and customer information

- Unique quotation reference.
- Quotation date.
- Customer name.
- Customer email.
- Phone number, when provided.
- Complete delivery address.

### Itemized table

- Product name.
- Product variant or size.
- Quantity.
- Unit price.
- Line-item total.

Use forest green table headers, ivory or white rows and right-aligned currency values.

### Estimated totals

- Product subtotal.
- Delivery fee or pending confirmation.
- Applicable taxes or pending confirmation.
- Total estimate if calculable.

Use a prominent forest green amount block with gold accents.

Do not present an incomplete estimate as the final amount payable.

### Payment information

Display two side-by-side payment cards:

- Zelle with purple accent styling.
- Cash App with green accent styling.

Each card should display its configured QR code, payment instructions and verified recipient information when available.

### Terms

Include:

"This quotation is an estimate and does not constitute a confirmed order or payment receipt. Claire Leader Global Group will contact you to confirm product availability, delivery arrangements and the final payable amount before payment."

Footer:

"Thank you for your trust!"

Add the quotation reference and page numbers.

Ensure the same quotation snapshot is used for the PDF download and customer email attachment.

Keep typical quotations to one page when possible, while allowing additional pages for larger requests.

## 10. Sample Zelle and Cash App QR codes

Generate two real, scannable demonstration QR code images using a JavaScript QR code library.

The Zelle sample QR must encode:

"DEMO ONLY - ZELLE PAYMENT NOT CONFIGURED - DO NOT SEND MONEY"

The Cash App sample QR must encode:

"DEMO ONLY - CASH APP PAYMENT NOT CONFIGURED - DO NOT SEND MONEY"

Both QR codes must encode plain text only.

Do not generate functioning payment URLs, fictional payment account details or random cashtags.

Save the files as:

- public/images/payment/zelle-demo-qr.png
- public/images/payment/cashapp-demo-qr.png

Visibly label both as:

"SAMPLE QR CODE — NOT FOR PAYMENT"

Include both codes in the demonstration quotation PDF.

Allow replacement with the business owner's verified official QR images through controlled configuration.

Use a DEMO_PAYMENT_QR_ENABLED configuration flag.

Production mode must never silently substitute demonstration QR codes for official payment credentials.

If official QR codes have not been configured, display a message explaining that payment instructions will be provided after business owner confirmation.

## 11. Amazon SES email notifications

Implement Amazon Simple Email Service using AWS SDK for JavaScript v3.

Create a reusable server-side email service that supports PDF attachments.

### Customer email

Subject:

Your Claire Leader Global Group Quotation – [Quotation Reference]

Include:

- Customer greeting.
- Quotation reference.
- Requested products.
- Estimated amount.
- PDF attachment.
- Next-step instructions.
- Business contact information.

### Business owner email

Subject:

New Customer Quotation Request – [Quotation Reference]

Include:

- Customer name.
- Customer email.
- Phone number, when provided.
- Delivery address.
- Selected products.
- Quantities.
- Estimated amount.
- Payment preference.
- Additional comments.
- PDF attachment.

The business owner will follow up manually.

Use a verified Amazon SES sending identity or domain and configure the required production sending access before launch.

Use least-privilege IAM permissions and AWS-managed credentials where supported.

Do not expose credentials to browsers.

Do not use Resend.

## 12. MongoDB database architecture

Use the following collections:

### products

Store:

- name
- slug
- sku
- category
- description
- origin
- images
- variants
- prices
- availability
- isActive
- timestamps

### quotations

Store:

- reference
- customer
- deliveryAddress
- items
- subtotalCents
- deliveryFeeCents
- taxCents
- totalEstimateCents
- preferredPaymentMethod
- customerComments
- quotationStatus
- pdfStatus
- customerEmailStatus
- businessEmailStatus
- idempotencyKey
- timestamps

Represent unconfirmed fees and amounts explicitly rather than using misleading zero values.

Preserve product and price snapshots for historical quotations.

### business_settings

Store configurable business identity, contact information, payment configuration, delivery settings and quotation terms.

### email_logs

Store minimal delivery metadata, provider message IDs, statuses, timestamps and sanitized errors.

Provide product seed scripts using clearly labeled demonstration prices where actual prices have not yet been supplied.

Prevent production quotation generation for products without owner-approved sizes and prices.

## 13. Backend API

Implement:

- GET /api/products
- POST /api/quotations
- GET /api/quotations/[reference]/pdf
- GET /api/health

Require secure, expiring, unguessable PDF download tokens or equivalent authorization.

Do not expose customer information through public quotation reference numbers.

Do not provide public endpoints for listing customer quotations.

Use the Node.js runtime for server-side services that require it.

## 14. Application structure

Organize the project using modular JavaScript components.

Suggested structure:

- app/
- app/api/
- components/layout/
- components/landing/
- components/products/
- components/quotation/
- components/ui/
- lib/database/
- lib/services/
- lib/validation/
- lib/pdf/
- lib/email/
- lib/security/
- models/
- public/images/brand/
- public/images/hero/
- public/images/products/
- public/images/lifestyle/
- public/images/collections/
- public/images/payment/
- scripts/
- tests/

Reusable components:

- Header
- Footer
- HeroSection
- ProductCollection
- ProductCard
- ProductGallery
- QuantitySelector
- QuoteEstimator
- CustomerQuoteForm
- QuoteTotals
- PaymentMethods
- QuoteSuccess
- CulinaryInspiration
- BrandStory
- ContactSection

Maintain a clear separation between UI components, pricing logic, database access, PDF generation and email delivery.

## 15. Security and reliability

Implement:

- Zod server-side validation.
- Authoritative server-side price calculation.
- Product quantity validation.
- Rate limiting.
- Anti-spam controls.
- NoSQL injection protection.
- XSS protection.
- Secure download authorization.
- Idempotency.
- Secure HTTP headers.
- Privacy-conscious logs.
- Data retention controls.
- Graceful email error handling.
- Server-only secrets.

Never expose MongoDB credentials, AWS credentials or personal customer records.

Do not collect banking credentials or payment application passwords.

## 16. Accessibility, SEO and performance

Implement:

- Accessible form labels.
- Keyboard navigation.
- Responsive typography.
- Accessible color contrast.
- Descriptive image alternative text.
- Optimized images.
- Appropriate image loading priorities.
- Lazy loading below the fold.
- Responsive image sizes.
- Metadata and Open Graph information.
- Sitemap and robots.txt.
- Verified product structured data, when appropriate.

Aim for excellent measured Lighthouse performance and accessibility results.

Do not sacrifice visual quality for unnecessary animations or unoptimized image loading.

## 17. AWS Amplify deployment

Prepare the application for deployment using AWS Amplify.

Provide:

- amplify.yml
- .env.example
- .gitignore
- README.md
- ASSETS.md
- Product seed script
- Amazon SES configuration guide
- AWS IAM permissions guide
- AWS Secrets Manager integration guide
- Custom domain configuration guide

Environment variable placeholders:

- MONGODB_URI
- AWS_REGION
- SES_FROM_EMAIL
- BUSINESS_NOTIFICATION_EMAIL
- BUSINESS_PHONE
- BUSINESS_WHATSAPP
- NEXT_PUBLIC_SITE_URL
- QUOTE_TOKEN_SECRET
- BUSINESS_SECRET_ARN
- DEMO_PAYMENT_QR_ENABLED

Prefer AWS-managed runtime credentials wherever supported.

Never commit live credentials, personal customer data or payment account secrets to GitHub.

## 18. Development phases

### Phase 1 — Asset integration and design system

- Locate and validate the five existing luxury images.
- Preserve original master images.
- Create optimized website versions.
- Configure typography and brand colors.
- Prepare desktop and mobile hero compositions.
- Document assets in ASSETS.md.

### Phase 2 — Responsive frontend

- Implement navigation.
- Build the luxury homepage hero.
- Implement product cards and galleries.
- Build culinary inspiration, brand story and contact sections.
- Verify desktop, tablet and mobile layouts.

### Phase 3 — Interactive Quote Estimator

- Implement product selection.
- Add quantity controls.
- Implement dynamic totals.
- Create the customer quotation form.
- Integrate MongoDB products.

### Phase 4 — PDF and database workflow

- Validate quotation requests.
- Implement quotation persistence.
- Generate branded PDF quotations.
- Generate demonstration payment QR codes.
- Implement secure PDF downloads.

### Phase 5 — Amazon SES

- Implement customer email notifications.
- Implement business owner notifications.
- Attach PDF quotations.
- Track delivery status and handle failures.

### Phase 6 — Testing and deployment

- Test all customer workflows.
- Test desktop, tablet and mobile layouts.
- Test quotation calculations and security.
- Verify generated PDF documents.
- Verify demonstration QR codes.
- Verify Amazon SES notifications.
- Prepare AWS Amplify deployment.

Complete and test each phase before moving to the next.

## 19. Acceptance criteria

The completed application must satisfy the following:

- The existing wide luxury hero banner is used on the homepage.
- Both products are visible in the desktop and mobile hero experience.
- Hero text does not cover product labels.
- Existing generated luxury photographs are used correctly.
- Product branding remains recognizable.
- Customers can select multiple products and quantities.
- Quotation totals update immediately.
- Server-side calculations reject manipulated prices.
- Valid quotation requests are stored in MongoDB.
- PDF quotations download and open successfully.
- PDF documents contain the correct customer and delivery information.
- Demonstration PDFs contain both sample QR codes.
- Sample QR codes scan to non-payable demonstration text.
- Customer and business owner emails are sent through Amazon SES.
- Email failures do not lose quotation records.
- No customer credentials or payment details are exposed.
- The application runs successfully using JavaScript only.

## 20. Out of scope for MVP V1.1

Do not implement:

- Administrator dashboard.
- Customer registration.
- Customer login.
- Separate shopping cart page.
- Integrated online payment gateways.
- Automated payment verification.
- Delivery tracking.
- Automated inventory management.
- Microservices.
- Separate backend applications.

Preserve the ability to add these capabilities in future versions.

## 21. Final deliverables

Deliver:

1. Complete Next.js application source code.
2. Optimized luxury product image assets.
3. Responsive desktop and mobile hero sections.
4. Single-page luxury digital storefront.
5. Interactive Quote Estimator.
6. MongoDB database integration.
7. Professional PDF quotation generator.
8. Sample quotation PDF with Zelle and Cash App demonstration QR codes.
9. Amazon SES notification service.
10. AWS Amplify deployment configuration.
11. Installation and deployment documentation.
12. Security and functional test results.
13. Desktop, tablet and smartphone screenshots.

The final application must position Claire Leader Global Group as a premium African culinary brand.

Prioritize exceptional photography, simple customer interactions, fast performance, secure quotation processing, maintainability and affordable cloud deployment.

Begin with Phase 1 and use the existing generated images before creating any additional visual assets.