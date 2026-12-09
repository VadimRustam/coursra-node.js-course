# TravelBloom — Travel Recommendation Web Application

TravelBloom is a static travel recommendation web application built with **HTML5**, **CSS3**, **Vanilla JavaScript**, and **JSON** as the final project for the IBM JavaScript Programming Essentials course on Coursera.

## Features

- **Multi-page navigation (`index.html`, `about.html`, `contact.html`)** with a clearly structured navigation bar containing the six required elements on the Home page (`Home`, `About Us`, `Contact Us`, search input, `Search` button, and `Clear` button).
- **Dynamic JSON data loading** via the Fetch API (`travel_recommendation_api.json`) with error handling.
- **Case-insensitive, whitespace-tolerant search**:
  - `beach` / `beaches` — displays at least two beaches (*Bora Bora*, *Copacabana Beach*).
  - `temple` / `temples` — displays at least two temples (*Angkor Wat*, *Kinkaku-ji Temple*).
  - `country` / `countries` — displays multiple distinct countries (*Australia*, *Japan*, *Brazil*) with images and descriptions.
  - Specific country names (e.g., `Japan`, `Australia`, `Brazil`) — displays curated cities and landmarks within that country.
- **Keyboard & button triggers**: Supports clicking **Search**, pressing **Enter**, quick search tags, and resetting results with **Clear**.
- **About Us page**: Company overview, mission, goals, and fictional team profiles with roles, responsibilities, and personal travel recommendations.
- **Contact Us page**: Contact details and an interactive feedback form with required-field & email validation that opens a `mailto:` draft in the visitor's email client (configurable via `data-recipient` in `contact.html`).
- **GitHub Pages compatible**: Uses relative paths throughout.

## Project Structure

```text
.
├── index.html                    # Home page with hero intro, 6-element navbar, and search results
├── about.html                    # About Us page (company, mission, goals, team)
├── contact.html                  # Contact Us page (contact info, validated form with mailto:)
├── style.css                     # Shared responsive styles
├── travel_recommendation.js      # Fetch API search, Clear logic, and Contact form validation
├── travel_recommendation_api.json # Destination dataset (countries, temples, beaches)
├── images/                       # Local licensed destination photographs
└── README.md                     # Project documentation and image attributions
```

## Running Locally

Because browsers block `fetch()` requests to local JSON files when opened directly over `file://`, run a local HTTP server from the project root:

Using Python 3:
```bash
python -m http.server 8000
```

Or using Node.js:
```bash
npx http-server -p 8000
```

Then open `http://localhost:8000/` in your browser.

## Publishing on GitHub Pages

1. Push the project files to the `master` branch of the public repository (`https://github.com/VadimRustam/coursra-node.js-course`).
2. Open the repository on GitHub and go to **Settings** → **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Select branch **`master`** and folder **`/ (root)`**, then click **Save**.
5. After deployment finishes, access the live site at:
   `https://vadimrustam.github.io/coursra-node.js-course/`

## Image Sources & Licenses

All destination images are stored locally in `images/` and sourced from Wikimedia Commons under open licenses:

| Local File | Destination | Author | License | Source |
|---|---|---|---|---|
| `images/hero-travel.jpg` | Oia, Santorini | Anna.Tsolidou | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Oia_-_Santorini_2019.jpg) |
| `images/bora-bora.jpg` | Bora Bora, French Polynesia | The TerraMar Project | CC BY 2.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Bora_Bora_(16542797633).jpg) |
| `images/copacabana.jpg` | Copacabana Beach, Brazil | Wilfredo Rodríguez | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Copacabana,_Rio_de_Janeiro.jpg) |
| `images/angkor-wat.jpg` | Angkor Wat, Cambodia | Jakub Hałun | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:20171126_Angkor_Wat_4712_DxO.jpg) |
| `images/kinkaku-ji.jpg` | Kinkaku-ji Temple, Japan | Basile Morin | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Water_reflection_of_Kinkaku-ji_Temple_a_sunny_day,_Kyoto,_Japan.jpg) |
| `images/sydney.jpg` | Sydney Opera House, Australia | Dietmar Rabich | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Sydney_(AU),_Opera_House_--_2019_--_3054.jpg) |
| `images/melbourne.jpg` | Melbourne, Australia | Diliff | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Melbourne_yarra_twilight.jpg) |
| `images/tokyo.jpg` | Tokyo Tower, Japan | David Kernan | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tokyo_Tower,_Minato_City.jpg) |
| `images/kyoto.jpg` | Fushimi Inari, Kyoto, Japan | Basile Morin | CC BY-SA 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Torii_path_with_lantern_at_Fushimi_Inari_Taisha_Shrine,_Kyoto,_Japan.jpg) |
| `images/rio.jpg` | Rio de Janeiro & Sugarloaf Mountain | Wilfredo Rodríguez | CC0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Rio_de_Janeiro_skyline_and_Sugarloaf_Mountain_at_sunset,_Brazil_3.jpg) |
| `images/sao-paulo.jpg` | Octávio Frias Bridge, São Paulo | Heitor Carvalho Jorge | CC BY-SA 3.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Ponte_Oct%C3%A1vio_Frias_no_Brooklin,_S%C3%A3o_Paulo.JPG) |
