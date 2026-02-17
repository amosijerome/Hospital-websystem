# Modern Website

A fully responsive, modern website built with HTML, CSS, and JavaScript.

## Features

- **Responsive Design**: Works perfectly on all devices (desktop, tablet, mobile)
- **Modern UI/UX**: Clean, professional design with smooth animations
- **Interactive Elements**: 
  - Mobile navigation menu
  - Animated statistics counters
  - Smooth scrolling
  - Portfolio filtering
  - FAQ accordion
  - Contact form validation
  - Back to top button

## Pages

1. **Home** (`index.html`) - Landing page with hero section, services, and stats
2. **About** (`about.html`) - Company story, mission, vision, and team
3. **Services** (`services.html`) - Detailed service offerings
4. **Portfolio** (`portfolio.html`) - Project showcase with filtering
5. **Contact** (`contact.html`) - Contact form and information

## Technologies Used

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with animations and transitions
- **JavaScript (ES6+)** - Interactive functionality
- **Font Awesome** - Icon library

## File Structure

```
website-project/
├── index.html          # Home page
├── about.html          # About page
├── services.html       # Services page
├── portfolio.html      # Portfolio page
├── contact.html        # Contact page
├── css/
│   └── styles.css      # Main stylesheet
├── js/
│   └── script.js       # JavaScript functionality
└── README.md           # This file
```

## Getting Started

1. **Clone or download** the project files
2. **Open `index.html`** in your web browser
3. **Navigate** through the different pages using the navigation menu

### Local Development Server

For a better development experience, you can run a local server:

#### Using Python (if installed):
```bash
python -m http.server 8000
# or
python3 -m http.server 8000
```

#### Using Node.js (if installed):
```bash
npx serve -s . -l 8000
```

#### Using VS Code Live Server:
- Install the "Live Server" extension
- Right-click on `index.html` and select "Open with Live Server"

Then visit `http://localhost:8000` in your browser.

## Customization

### Colors
Main colors are defined in CSS variables at the top of `styles.css`:
- Primary Blue: `#2563eb`
- Secondary Purple: `#667eea`
- Success Green: `#10b981`
- Error Red: `#ef4444`

### Fonts
The website uses system fonts for optimal performance:
- `'Segoe UI', Tahoma, Geneva, Verdana, sans-serif`

### Content
- Update text content in HTML files
- Replace placeholder images with actual images
- Modify contact information in the footer
- Update social media links

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)
- Mobile browsers

## Features Breakdown

### Navigation
- Fixed header with blur effect on scroll
- Mobile-responsive hamburger menu
- Active link highlighting based on scroll position

### Animations
- Floating elements in hero section
- Counter animations for statistics
- Smooth scroll animations
- Hover effects on cards and buttons

### Forms
- Contact form with validation
- Error handling and success messages
- Mobile-friendly input fields

### Portfolio
- Filter buttons for project categories
- Smooth filtering animations
- Hover overlays with project details

### FAQ Section
- Accordion-style expandable items
- Smooth open/close animations
- Only one item open at a time

## Performance Optimizations

- Minimal external dependencies
- Optimized CSS with efficient selectors
- Lazy loading ready structure
- Semantic HTML for better SEO
- Responsive images support

## License

This project is open source and available under the [MIT License](LICENSE).

## Support

If you have any questions or need help with customization, feel free to reach out!

---

**Built with ❤️ using HTML, CSS, and JavaScript**
