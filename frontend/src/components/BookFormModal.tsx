import { t, useLocale } from "../locales";
import { useState } from "react";
import type { Book, BookPayload } from "../types";
import { useLibraryStore } from "../store/libraryStore";
import { X, BookPlus, Save, ImagePlus, Loader2 } from "lucide-react";
import { uploadImage } from "../lib/cloudinary";
import { Combobox } from "./Combobox";

interface BookFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookToEdit?: Book | null;
}

export const BookFormModal: React.FC<BookFormModalProps> = ({
  isOpen,
  onClose,
  bookToEdit,
}) => {
  if (!isOpen) return null;

  return (
    <BookFormModalContent
      key={bookToEdit?.id ?? "new"}
      onClose={onClose}
      bookToEdit={bookToEdit}
    />
  );
};

const BookFormModalContent: React.FC<{
  onClose: () => void;
  bookToEdit?: Book | null;
}> = ({ onClose, bookToEdit }) => {
  useLocale();
  const {
    categories,
    publishers,
    authors,
    createBook,
    updateBook,
    addToast,
    createCategory,
    createPublisher,
    createAuthor,
  } = useLibraryStore();

  const [title, setTitle] = useState(bookToEdit?.title ?? "");
  const [isbn, setIsbn] = useState(bookToEdit?.isbn ?? "");
  const [categoryId, setCategoryId] = useState(bookToEdit?.categoryId || "");
  const [publisherId, setPublisherId] = useState(bookToEdit?.publisherId || "");
  const [publishYear, setPublishYear] = useState<number | "">(
    bookToEdit ? bookToEdit.publishYear || "" : new Date().getFullYear(),
  );
  const [description, setDescription] = useState(bookToEdit?.description || "");
  const [coverImage, setCoverImage] = useState(bookToEdit?.coverImage || "");
  const [totalCopies, setTotalCopies] = useState<number>(
    bookToEdit ? bookToEdit.totalCopies : 1,
  );
  const [shelfLocation, setShelfLocation] = useState(
    bookToEdit?.shelfLocation || "",
  );
  const [selectedAuthorIds, setSelectedAuthorIds] = useState<string[]>(
    bookToEdit?.authors ? bookToEdit.authors.map((a) => a.authorId) : [],
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [urlDraft, setUrlDraft] = useState("");

  const applyUrl = () => {
    const url = urlDraft.trim();
    if (!url) return;
    setCoverImage(url);
    setUrlDraft("");
    setShowUrlInput(false);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      addToast(t("BookFormModal.theImageExceeds5MB"), "error");
      return;
    }
    setIsUploading(true);
    try {
      setCoverImage(await uploadImage(file));
    } catch {
      addToast(t("BookFormModal.imageUploadFailedPleaseTryAgain"), "error");
    } finally {
      setIsUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const payload: BookPayload = {
        title,
        isbn,
        categoryId: categoryId || null,
        publisherId: publisherId || null,
        publishYear: publishYear ? Number(publishYear) : null,
        description: description || null,
        coverImage: coverImage || null,
        totalCopies: Number(totalCopies),
        shelfLocation: shelfLocation || null,
        authorIds: selectedAuthorIds,
      };

      if (bookToEdit) {
        await updateBook(bookToEdit.id, payload);
      } else {
        await createBook(payload);
      }
      onClose();
    } catch {
      // error handled in store toast
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-canvas border border-hairline w-full max-w-2xl rounded-lg shadow-2xl overflow-hidden text-ink max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline-cool bg-canvas-soft">
          <div className="flex items-center gap-2">
            <BookPlus className="w-5 h-5 text-primary" />
            <h3 className="font-semibold text-sm text-ink">
              {bookToEdit ? t("BookFormModal.editBookDetails") : t("BookFormModal.addANewTitle")}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="text-ink-mute hover:text-ink transition-colors p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="overflow-y-auto p-6 space-y-4 flex-1"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.bookTitle")}</label>
              <input
                type="text"
                required
                placeholder={t("BookFormModal.enterABookTitle")}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.isbn")}</label>
              <input
                type="text"
                required
                placeholder="978-604-..."
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.totalCopies")}</label>
              <input
                type="number"
                required
                min={1}
                value={totalCopies}
                onChange={(e) =>
                  setTotalCopies(Math.max(1, parseInt(e.target.value) || 1))
                }
                className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.category")}</label>
              <Combobox
                options={categories}
                value={categoryId ? [categoryId] : []}
                onChange={(ids) => setCategoryId(ids[0] || "")}
                onCreate={(name) => createCategory({ name })}
                placeholder={t("BookFormModal.findOrAddACategory")}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.publisher")}</label>
              <Combobox
                options={publishers}
                value={publisherId ? [publisherId] : []}
                onChange={(ids) => setPublisherId(ids[0] || "")}
                onCreate={(name) => createPublisher({ name })}
                placeholder={t("BookFormModal.findOrAddAPublisher")}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.publicationYear")}</label>
              <input
                type="number"
                placeholder="2024"
                value={publishYear}
                onChange={(e) =>
                  setPublishYear(e.target.value ? parseInt(e.target.value) : "")
                }
                className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.shelfLocation")}</label>
              <input
                type="text"
                placeholder={t("BookFormModal.shelfA02Row3")}
                value={shelfLocation}
                onChange={(e) => setShelfLocation(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.coverImage")}</label>
              <div className="flex items-center gap-3">
                <div className="w-16 h-20 shrink-0 rounded-sm border border-hairline bg-canvas-soft overflow-hidden flex items-center justify-center text-ink-mute-2">
                  {coverImage ? (
                    <img src={coverImage} alt={t("BookFormModal.coverImage")} className="w-full h-full object-cover" />
                  ) : (
                    <ImagePlus className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="px-3 py-1.5 text-xs font-medium border border-hairline rounded-sm bg-canvas hover:bg-canvas-soft cursor-pointer flex items-center gap-1.5">
                      {isUploading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImagePlus className="w-3.5 h-3.5" />
                      )}
                      <span>{isUploading ? t("BookFormModal.uploading") : t("BookFormModal.uploadImage")}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        disabled={isUploading}
                        onChange={handleCoverUpload}
                      />
                    </label>
                    {coverImage && (
                      <button
                        type="button"
                        onClick={() => setCoverImage("")}
                        className="text-xs text-accent-tomato hover:underline cursor-pointer"
                      >{t("BookFormModal.removeImage")}</button>
                    )}
                  </div>
                  {showUrlInput ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="url"
                        autoFocus
                        placeholder={t("BookFormModal.pasteAnImageURLHttps")}
                        value={urlDraft}
                        onChange={(e) => setUrlDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            applyUrl();
                          }
                        }}
                        className="flex-1 px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
                      />
                      <button
                        type="button"
                        onClick={applyUrl}
                        className="px-3 py-2 text-xs font-medium bg-primary hover:bg-primary-deep text-on-primary rounded-sm cursor-pointer"
                      >{t("BookFormModal.useThisImage")}</button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setShowUrlInput(true)}
                      className="text-xs text-primary-deep hover:underline cursor-pointer"
                    >{t("BookFormModal.orEnterAnImageURL")}</button>
                  )}
                </div>
              </div>
            </div>

            {/* Authors Multi-select */}
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.authors")}{selectedAuthorIds.length}{t("BookFormModal.selected")}</label>
              <Combobox
                multiple
                options={authors}
                value={selectedAuthorIds}
                onChange={setSelectedAuthorIds}
                onCreate={(name) => createAuthor({ name })}
                placeholder={t("BookFormModal.findOrAddAnAuthor")}
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-ink-mute mb-1">{t("BookFormModal.bookSummary")}</label>
              <textarea
                rows={3}
                placeholder={t("BookFormModal.introduceThisBook")}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-hairline rounded-sm focus:outline-none focus:border-primary bg-canvas"
              />
            </div>
          </div>

          {/* Footer buttons */}
          <div className="pt-4 border-t border-hairline-cool flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-hairline rounded-sm text-xs font-medium hover:bg-canvas-soft text-ink cursor-pointer"
            >{t("BookFormModal.cancel")}</button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 bg-primary hover:bg-primary-deep text-on-primary rounded-sm text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{bookToEdit ? t("BookFormModal.saveChanges") : t("BookFormModal.createBook")}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
