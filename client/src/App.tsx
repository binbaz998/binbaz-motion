import { useEffect, useMemo, useState } from "react";
import { About } from "./components/About";
import { Contact } from "./components/Contact";
import { FAQ } from "./components/FAQ";
import { Footer } from "./components/Footer";
import { Hero } from "./components/Hero";
import { Nav } from "./components/Nav";
import { Packages } from "./components/Packages";
import { Process } from "./components/Process";
import { Services } from "./components/Services";
import { VideoDialog } from "./components/VideoDialog";
import { WhatsAppShortcut } from "./components/WhatsAppShortcut";
import { Work } from "./components/Work";
import { useMediaIndex } from "./hooks/useMediaIndex";
import type { CollaborationId, InquiryState, PortfolioVideo } from "./types";

const EMPTY_INQUIRY: InquiryState = {
  name: "",
  videoType: "",
  collaboration: "",
  language: "",
  length: "",
  brief: "",
};

export default function App() {
  const { index, loading, error } = useMediaIndex();
  const [category, setCategory] = useState("all");
  const [language, setLanguage] = useState("all");
  const [query, setQuery] = useState("");
  const [activeVideo, setActiveVideo] = useState<PortfolioVideo | null>(null);
  const [inquiry, setInquiry] = useState<InquiryState>(EMPTY_INQUIRY);

  useEffect(() => {
    const onPlay = (event: Event) => {
      const current = event.target;
      if (!(current instanceof HTMLVideoElement)) return;
      document.querySelectorAll("video").forEach((video) => {
        if (video !== current) video.pause();
      });
    };
    document.addEventListener("play", onPlay, true);
    return () => document.removeEventListener("play", onPlay, true);
  }, []);

  const featured = useMemo(() => {
    return index.videos.find((video) => video.featured) || index.showreel || index.videos[0] || null;
  }, [index]);

  const openVideo = (video: PortfolioVideo) => {
    document.querySelectorAll("video").forEach((element) => {
      element.pause();
    });
    setActiveVideo(video);
  };

  const closeVideo = () => setActiveVideo(null);

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <Nav />
      <main id="main">
        <Hero
          featured={featured}
          showreel={index.showreel}
          videos={index.videos}
          onWatchShowreel={() => {
            if (index.showreel) setActiveVideo(index.showreel);
          }}
          onOpen={openVideo}
        />
        <Work
          videos={index.videos}
          loading={loading}
          error={error}
          category={category}
          language={language}
          query={query}
          onCategory={setCategory}
          onLanguage={setLanguage}
          onQuery={setQuery}
          onOpen={openVideo}
        />
        <Services
          onSelect={(filter, title) => {
            setCategory(filter);
            setInquiry((current) => ({ ...current, videoType: title }));
            scrollTo("work");
          }}
        />
        <Packages
          onSelect={(id: CollaborationId) => {
            setInquiry((current) => ({ ...current, collaboration: id }));
            scrollTo("contact");
          }}
        />
        <Process />
        <About />
        <FAQ />
        <Contact inquiry={inquiry} onChange={setInquiry} />
      </main>
      <Footer />
      <VideoDialog video={activeVideo} onClose={closeVideo} />
      <WhatsAppShortcut hidden={Boolean(activeVideo)} />
    </>
  );
}
