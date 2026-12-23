import "@styles/globals.css";
import Footer from "@components/Footer";
import Nav from "@components/Nav";
import mangaList from "./mangaList.json";

export const metadata = {
  title: { default: "Reimi", template: "%s | Reimi" },
  description: "A simple manga reader",
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#1d1621" },
  ],
};

// Runs before first paint so the page never flashes the wrong theme
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="dark"||(!t&&matchMedia("(prefers-color-scheme: dark)").matches))document.documentElement.classList.add("dark")}catch(e){}`;

const books = mangaList.map(({ id, title, coverUrl }) => ({
  id,
  title,
  coverUrl: `${coverUrl}.256.jpg`,
}));

const RootLayout = ({ children }) => (
  <html lang="en" suppressHydrationWarning>
    <head>
      <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Dela+Gothic+One&family=Zen+Kaku+Gothic+New:wght@400;500;700;900&display=swap"
      />
    </head>
    <body className="flex min-h-dvh flex-col">
      <Nav />
      {children}
      <Footer books={books} />
    </body>
  </html>
);

export default RootLayout;
