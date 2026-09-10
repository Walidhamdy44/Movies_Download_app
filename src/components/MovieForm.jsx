import { useState } from "react";
import { CloudArrowDown, FilmReel, Image, LinkSimple, WarningCircle } from "@phosphor-icons/react";
import { useLanguage } from "../i18n";
import { isValidUrl } from "../utils/helpers";
import { API_BASE_URL } from "../config/api";
import { Field, Input, Textarea } from "./ui/Input";
import { Button } from "./ui/Button";
import { Badge } from "./ui/Badge";

function detectWebsiteType(url) {
  if (!url) return null;
  const lowerUrl = url.toLowerCase();
  if (lowerUrl.includes("wecima")) return "wecima";
  if (lowerUrl.includes("egydead")) return "egydead";
  return null;
}

function getInitialFormData(movie) {
  return {
    name: movie?.name || "",
    name_ar: movie?.name_ar || "",
    poster_url: movie?.poster_url || "",
    movie_url: movie?.movie_url || "",
    year: movie?.year || "",
    quality: movie?.quality || "",
    rating: movie?.rating || "",
    duration: movie?.duration || "",
    genres: Array.isArray(movie?.genres)
      ? movie.genres.join(", ")
      : movie?.genres || "",
    description: movie?.description || "",
    description_ar: movie?.description_ar || "",
    download_links: movie?.download_links || [],
  };
}

export default function MovieForm({
  movie = null,
  onSubmit,
  onCancel,
  isLoading = false,
}) {
  const { language, t } = useLanguage();

  const [formData, setFormData] = useState(() => getInitialFormData(movie));
  const [prevMovie, setPrevMovie] = useState(movie);
  const [errors, setErrors] = useState({});
  const [isFetching, setIsFetching] = useState(false);
  const [fetchStatus, setFetchStatus] = useState(null);
  const [previewError, setPreviewError] = useState(false);

  if (movie !== prevMovie) {
    setPrevMovie(movie);
    setFormData(getInitialFormData(movie));
  }

  const detectedSite = detectWebsiteType(formData.movie_url);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
    if (name === "poster_url") {
      setPreviewError(false);
    }
  };

  const handleFetchData = async () => {
    if (!formData.movie_url.trim()) {
      setErrors((prev) => ({
        ...prev,
        movie_url: language === "ar" ? "الرابط مطلوب" : "URL is required",
      }));
      return;
    }
    if (!isValidUrl(formData.movie_url)) {
      setErrors((prev) => ({
        ...prev,
        movie_url: language === "ar" ? "رابط غير صالح" : "Invalid URL",
      }));
      return;
    }

    setIsFetching(true);
    setFetchStatus({
      type: "info",
      message:
        language === "ar"
          ? "جاري جلب معلومات الفيلم من السيرفر..."
          : "Fetching movie metadata from source...",
    });

    try {
      const url = `${API_BASE_URL}/extract/info?url=${encodeURIComponent(formData.movie_url)}`;
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000);

      const response = await fetch(url, {
        method: "GET",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server error: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.movie) {
        const info = result.movie;
        const downloadLinks = result.download_links || [];

        setFormData((prev) => ({
          ...prev,
          name: info.title || prev.name,
          year: info.year || prev.year,
          quality: info.quality || prev.quality,
          rating: info.rating || prev.rating,
          poster_url: info.image || prev.poster_url,
          duration: info.duration || prev.duration,
          genres: info.genres?.length ? info.genres.join(", ") : prev.genres,
          download_links:
            downloadLinks.length > 0 ? downloadLinks : prev.download_links,
        }));
        setPreviewError(false);
        setFetchStatus({
          type: "success",
          message:
            language === "ar"
              ? "تم جلب البيانات بنجاح!"
              : "Movie metadata fetched successfully!",
        });
      } else {
        setFetchStatus({
          type: "warning",
          message:
            result.message ||
            (language === "ar"
              ? "تعذر استخراج البيانات من الرابط"
              : "Could not extract data from URL"),
        });
      }
    } catch (err) {
      setFetchStatus({
        type: "error",
        message:
          err.name === "AbortError"
            ? language === "ar"
              ? "انتهت مهلة الاتصال. يرجى إدخال البيانات يدوياً."
              : "Request timed out. Please enter details manually."
            : err.message || (language === "ar" ? "فشل الجلب" : "Failed to fetch"),
      });
    } finally {
      setIsFetching(false);
    }
  };

  const validate = () => {
    const errs = {};
    if (!formData.name.trim()) {
      errs.name = language === "ar" ? "اسم الفيلم مطلوب" : "Movie title is required";
    }
    if (!formData.movie_url.trim()) {
      errs.movie_url = language === "ar" ? "الرابط مطلوب" : "URL is required";
    } else if (!isValidUrl(formData.movie_url)) {
      errs.movie_url = language === "ar" ? "رابط غير صالح" : "Invalid URL";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      genres: formData.genres
        ? formData.genres
            .split(",")
            .map((g) => g.trim())
            .filter(Boolean)
        : [],
    };
    onSubmit(payload);
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {/* 1. Source URL & Metadata Fetch */}
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-muted)] border border-[var(--color-border-subtle)] p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="movie-url"
            className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5"
          >
            <LinkSimple size={16} className="text-[var(--color-accent)]" aria-hidden="true" />
            <span>{language === "ar" ? "رابط صفحة الفيلم" : "Source Movie URL"}</span>
            <span className="text-[var(--color-accent)]" aria-hidden="true">*</span>
          </label>

          {detectedSite && (
            <Badge variant="neutral" size="sm">
              {detectedSite === "wecima" ? "Wecima" : "EgyDead"}
            </Badge>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-2">
          <div className="flex-1">
            <Input
              id="movie-url"
              name="movie_url"
              type="url"
              value={formData.movie_url}
              onChange={handleChange}
              placeholder="https://tv10.egydead.live/movie/... or https://wecima.cx/watch/..."
              error={Boolean(errors.movie_url)}
              dir="ltr"
            />
            {errors.movie_url && (
              <p className="text-xs text-[var(--color-danger-text)] mt-1">{errors.movie_url}</p>
            )}
          </div>

          <Button
            type="button"
            variant="secondary"
            size="md"
            isLoading={isFetching}
            onClick={handleFetchData}
            icon={<CloudArrowDown size={16} weight="bold" />}
            className="shrink-0"
          >
            {language === "ar" ? "جلب البيانات" : "Fetch Info"}
          </Button>
        </div>

        {fetchStatus && (
          <div
            className={`p-2.5 rounded-[var(--radius-sm)] text-xs flex items-center gap-2 ${
              fetchStatus.type === "success"
                ? "bg-[var(--color-success-bg)] text-[var(--color-success-text)] border border-[var(--color-success-border)]"
                : fetchStatus.type === "error"
                ? "bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] border border-[var(--color-danger-border)]"
                : "bg-[#1e1b4b] text-[#c7d2fe] border border-[#312e81]"
            }`}
            role="status"
          >
            {fetchStatus.type === "error" && <WarningCircle size={16} className="shrink-0" />}
            <span>{fetchStatus.message}</span>
          </div>
        )}
      </div>

      {/* 2. Localized Identity */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted-subtle)] border-b border-[var(--color-border-subtle)] pb-1.5">
          {language === "ar" ? "بيانات الفيلم الأساسية" : "Identity & Titles"}
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            id="movie-name-en"
            label={language === "ar" ? "اسم الفيلم (بالإنجليزية)" : "Movie Title (English)"}
            required
            error={errors.name}
          >
            {({ id }) => (
              <Input
                id={id}
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Interstellar"
                error={Boolean(errors.name)}
                dir="ltr"
              />
            )}
          </Field>

          <Field
            id="movie-name-ar"
            label={language === "ar" ? "اسم الفيلم (بالعربية)" : "Movie Title (Arabic)"}
          >
            {({ id }) => (
              <Input
                id={id}
                name="name_ar"
                value={formData.name_ar}
                onChange={handleChange}
                placeholder="بين النجوم"
                dir="rtl"
              />
            )}
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field
            id="movie-desc-en"
            label={language === "ar" ? "الوصف (بالإنجليزية)" : "Description (English)"}
          >
            {({ id }) => (
              <Textarea
                id={id}
                name="description"
                value={formData.description}
                onChange={handleChange}
                rows={3}
                placeholder="Movie synopsis..."
                dir="ltr"
              />
            )}
          </Field>

          <Field
            id="movie-desc-ar"
            label={language === "ar" ? "الوصف (بالعربية)" : "Description (Arabic)"}
          >
            {({ id }) => (
              <Textarea
                id={id}
                name="description_ar"
                value={formData.description_ar}
                onChange={handleChange}
                rows={3}
                placeholder="نبذة عن الفيلم..."
                dir="rtl"
              />
            )}
          </Field>
        </div>
      </div>

      {/* 3. Media & Poster */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted-subtle)] border-b border-[var(--color-border-subtle)] pb-1.5">
          {language === "ar" ? "البوستر والوسائط" : "Poster & Artwork"}
        </h3>

        <div className="flex flex-col sm:flex-row gap-4 items-start">
          <div className="flex-1 w-full">
            <Field
              id="movie-poster"
              label={language === "ar" ? "رابط صورة البوستر" : "Poster Image URL"}
            >
              {({ id }) => (
                <Input
                  id={id}
                  name="poster_url"
                  type="url"
                  value={formData.poster_url}
                  onChange={handleChange}
                  placeholder="https://image.tmdb.org/t/p/w500/..."
                  dir="ltr"
                />
              )}
            </Field>
          </div>

          {/* Reserved aspect-ratio preview */}
          <div className="w-20 aspect-[2/3] rounded-[var(--radius-md)] bg-[#09090b] border border-[var(--color-border-subtle)] overflow-hidden shrink-0 flex items-center justify-center">
            {formData.poster_url && !previewError ? (
              <img
                src={formData.poster_url}
                alt=""
                onError={() => setPreviewError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <Image size={24} className="text-[var(--color-muted-subtle)]" aria-hidden="true" />
            )}
          </div>
        </div>
      </div>

      {/* 4. Release, Quality & Ratings */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted-subtle)] border-b border-[var(--color-border-subtle)] pb-1.5">
          {language === "ar" ? "تفاصيل الإصدار والتصنيف" : "Metadata & Release"}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Field id="movie-year" label={language === "ar" ? "السنة" : "Year"}>
            {({ id }) => (
              <Input
                id={id}
                name="year"
                value={formData.year}
                onChange={handleChange}
                placeholder="2024"
              />
            )}
          </Field>

          <Field id="movie-quality" label={language === "ar" ? "الجودة" : "Quality"}>
            {({ id }) => (
              <Input
                id={id}
                name="quality"
                value={formData.quality}
                onChange={handleChange}
                placeholder="1080p"
              />
            )}
          </Field>

          <Field id="movie-rating" label={language === "ar" ? "التقييم" : "Rating"}>
            {({ id }) => (
              <Input
                id={id}
                name="rating"
                value={formData.rating}
                onChange={handleChange}
                placeholder="8.5"
              />
            )}
          </Field>

          <Field id="movie-duration" label={language === "ar" ? "المدة" : "Duration"}>
            {({ id }) => (
              <Input
                id={id}
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                placeholder="120 min"
              />
            )}
          </Field>
        </div>

        <Field
          id="movie-genres"
          label={language === "ar" ? "التصنيفات (مفصولة بفواصل)" : "Genres (comma separated)"}
        >
          {({ id }) => (
            <Input
              id={id}
              name="genres"
              value={formData.genres}
              onChange={handleChange}
              placeholder="Action, Sci-Fi, Drama"
            />
          )}
        </Field>
      </div>

      {/* 5. Download Links Summary */}
      {formData.download_links && formData.download_links.length > 0 && (
        <div className="rounded-[var(--radius-lg)] bg-[var(--color-muted)] border border-[var(--color-border-subtle)] p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">
              {language === "ar" ? "روابط التحميل المرفقة" : "Attached Download Links"}
            </span>
            <Badge variant="success" size="sm">
              {formData.download_links.length} {language === "ar" ? "روابط" : "links"}
            </Badge>
          </div>
          <p className="text-xs text-[var(--color-muted-foreground)]">
            {language === "ar"
              ? "الروابط المباشرة جاهزة للتحميل والبث."
              : "Direct links ready for streaming and downloading."}
          </p>
        </div>
      )}

      {/* CTA Buttons - Docked at bottom so actions are always visible */}
      <div className="sticky bottom-0 z-10 -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 p-4 sm:p-5 bg-[var(--color-card)]/95 backdrop-blur-md border-t border-[var(--color-border)] flex items-center justify-end gap-3 mt-4">
        <Button type="button" variant="secondary" size="md" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="md"
          isLoading={isLoading}
          icon={<FilmReel size={16} weight="bold" />}
        >
          {movie
            ? language === "ar" ? "حفظ التعديلات" : "Save Changes"
            : language === "ar" ? "إضافة الفيلم" : "Add Movie"}
        </Button>
      </div>
    </form>
  );
}
