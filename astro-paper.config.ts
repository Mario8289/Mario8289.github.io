import { defineAstroPaperConfig } from "./src/types/config";

export default defineAstroPaperConfig({
  site: {
    url: "https://mario8289.github.io/", // TODO: placeholder, confirm before deploying
    title: "Anthony Marriott",
    description: "Data, algos and agents: what I'm building and what I'm learning.",
    author: "Anthony Marriott",
    profile: "https://www.linkedin.com/in/anthony-m-6391a6ba/",
    ogImage: "default-og.jpg",
    lang: "en",
    timezone: "Europe/London",
    dir: "ltr",
  },
  posts: {
    perPage: 4,
    perIndex: 4,
  },
  features: {
    lightAndDarkMode: true,
    dynamicOgImage: true,
    showArchives: true,
    showBackButton: true,
    editPost: {
      enabled: false,
    },
    search: "pagefind",
    toc: true,
  },
  socials: [
    { name: "github",   url: "https://github.com/Mario8289" },
    { name: "linkedin", url: "https://www.linkedin.com/in/anthony-m-6391a6ba/" },
  ],
  shareLinks: [
    { name: "linkedin", url: "https://www.linkedin.com/sharing/share-offsite/?url=" },
  ],
});