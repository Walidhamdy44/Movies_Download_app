import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MovieCard from "../../components/MovieCard";
import MovieIdentity from "../../components/movie/MovieIdentity";
import MoviePlayer from "../../components/movie/MoviePlayer";
import DownloadList from "../../components/movie/DownloadList";
import MovieMetadata from "../../components/movie/MovieMetadata";
import SearchBar from "../../components/SearchBar";
import { LanguageProvider } from "../../i18n";
import { AuthContext } from "../../context/AuthContext";
import { ToastProvider } from "../../components/Toast";

const mockAuthValue = {
  authenticated: false,
  user: null,
  loading: false,
  login: vi.fn(),
  logout: vi.fn(),
  register: vi.fn(),
};

const mockMovie = {
  id: "1",
  name: "Interstellar",
  name_ar: "بين النجوم",
  year: "2014",
  quality: "1080p",
  rating: "8.7",
  duration: "169 min",
  views: "15,200",
  poster_url: "https://example.com/poster.jpg",
  movie_url: "https://example.com/watch",
  description: "A team of explorers travel through a wormhole in space.",
  description_ar: "يسافر فريق من المستكشفين عبر ثقب دودي في الفضاء.",
  genres: ["Sci-Fi", "Adventure", "Drama"],
  created_at: "2024-01-15T12:00:00Z",
  download_links: [
    {
      url: "https://cdn.example.com/video.mp4",
      direct_link: "https://cdn.example.com/video.mp4",
      is_direct: true,
      quality: "1080p",
      host: "FastCDN",
    },
    {
      url: "https://filehost.com/download/123",
      is_direct: false,
      quality: "720p",
      host: "FileHost",
    },
  ],
};

function renderWithProviders(ui) {
  return render(
    <LanguageProvider>
      <AuthContext.Provider value={mockAuthValue}>
        <ToastProvider>
          <MemoryRouter>{ui}</MemoryRouter>
        </ToastProvider>
      </AuthContext.Provider>
    </LanguageProvider>,
  );
}

describe("Catalog and Movie Details", () => {
  describe("MovieCard", () => {
    it("renders movie title, year, and quality badge", () => {
      renderWithProviders(<MovieCard movie={mockMovie} index={0} />);

      expect(screen.getByText("Interstellar")).toBeInTheDocument();
      expect(screen.getByText("2014")).toBeInTheDocument();
      expect(screen.getByText("1080p")).toBeInTheDocument();
      expect(screen.getByRole("link")).toHaveAttribute("href", "/movie/1");
    });

    it("indicates direct download availability", () => {
      renderWithProviders(<MovieCard movie={mockMovie} index={0} />);
      expect(screen.getByTitle("Download available")).toBeInTheDocument();
    });
  });

  describe("MovieIdentity", () => {
    it("renders metadata badges, ratings, and genre tags", () => {
      renderWithProviders(<MovieIdentity movie={mockMovie} />);

      expect(screen.getByText("2014")).toBeInTheDocument();
      expect(screen.getByText("8.7")).toBeInTheDocument();
      expect(screen.getByText("169 min")).toBeInTheDocument();
      expect(screen.getByText("15,200")).toBeInTheDocument();
      expect(screen.getByText("Sci-Fi")).toBeInTheDocument();
      expect(screen.getByText("Adventure")).toBeInTheDocument();
    });
  });

  describe("MoviePlayer", () => {
    it("renders video element when direct video URL is present", () => {
      const { container } = renderWithProviders(
        <MoviePlayer
          movie={mockMovie}
          directVideoUrl="https://cdn.example.com/video.mp4"
          directLinkIndex={0}
        />,
      );

      const video = container.querySelector("video");
      expect(video).toBeInTheDocument();
      expect(video).toHaveAttribute("src", "https://cdn.example.com/video.mp4");
    });

    it("renders iframe when embed URL is present", () => {
      renderWithProviders(
        <MoviePlayer
          movie={mockMovie}
          embedUrl="https://www.youtube.com/embed/dQw4w9WgXcQ"
        />,
      );

      const iframe = screen.getByTitle("Interstellar");
      expect(iframe).toBeInTheDocument();
      expect(iframe).toHaveAttribute(
        "src",
        "https://www.youtube.com/embed/dQw4w9WgXcQ",
      );
    });

    it("renders external link fallback when media cannot be embedded", () => {
      renderWithProviders(
        <MoviePlayer movie={mockMovie} embedUrl={null} directVideoUrl={null} />,
      );

      expect(
        screen.getByText(
          /This video cannot be embedded. Click the button below to watch it on the original website./i,
        ),
      ).toBeInTheDocument();
      expect(screen.getByRole("link", { name: /Watch Now/i })).toHaveAttribute(
        "href",
        "https://example.com/watch",
      );
    });
  });

  describe("DownloadList", () => {
    it("renders download links with quality and direct badges", () => {
      renderWithProviders(
        <DownloadList
          links={mockMovie.download_links}
          copiedUrl={null}
          onCopyLink={vi.fn()}
        />,
      );

      expect(screen.getByText("FastCDN")).toBeInTheDocument();
      expect(screen.getByText("FileHost")).toBeInTheDocument();
      expect(screen.getByText("Direct Link")).toBeInTheDocument();
      expect(screen.getByText("Page Link")).toBeInTheDocument();
    });

    it("handles copying a download link", () => {
      const onCopyMock = vi.fn();

      renderWithProviders(
        <DownloadList
          links={mockMovie.download_links}
          copiedUrl={null}
          onCopyLink={onCopyMock}
        />,
      );

      const copyButtons = screen.getAllByRole("button", { name: /Copy Link/i });
      expect(copyButtons.length).toBeGreaterThan(0);
      fireEvent.click(copyButtons[0]);

      expect(onCopyMock).toHaveBeenCalledWith("https://cdn.example.com/video.mp4");
    });
  });

  describe("MovieMetadata", () => {
    it("renders synopsis and source link", () => {
      renderWithProviders(<MovieMetadata movie={mockMovie} />);

      expect(screen.getByText(mockMovie.description)).toBeInTheDocument();
      expect(screen.getByText(mockMovie.movie_url)).toBeInTheDocument();
    });
  });

  describe("SearchBar", () => {
    it("triggers onSearch after debounce delay", async () => {
      const onSearchMock = vi.fn();

      renderWithProviders(
        <SearchBar defaultValue="" onSearch={onSearchMock} placeholder="Search..." />,
      );

      const input = screen.getByRole("searchbox");
      fireEvent.change(input, { target: { value: "Oppenheimer" } });

      expect(onSearchMock).not.toHaveBeenCalled();

      await new Promise((resolve) => setTimeout(resolve, 350));
      expect(onSearchMock).toHaveBeenCalledWith("Oppenheimer");
    });
  });
});
