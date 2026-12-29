import { t, useLocale } from "../locales";
import React, { useState } from "react";
import type { Category, Author, Publisher } from "../types";
import { useLibraryStore } from "../store/libraryStore";
import { X } from "lucide-react";

interface CategoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  category?: Category | null;
}

export const CategoryModal: React.FC<CategoryModalProps> = ({
  isOpen,
  onClose,
  category,
}) => {
  if (!isOpen) return null;

  return (
    <CategoryModalContent
      key={category?.id ?? "new"}
      onClose={onClose}
      category={category}
    />
  );
};

const CategoryModalContent: React.FC<{
  onClose: () => void;
  category?: Category | null;
}> = ({ onClose, category }) => {
  useLocale();
  const { createCategory, updateCategory } = useLibraryStore();
  const [name, setName] = useState(category?.name ?? "");
  const [description, setDescription] = useState(category?.description || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (category) {
      await updateCategory(category.id, { name, description });
    } else {
      await createCategory({ name, description });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-canvas border border-hairline w-full max-w-sm rounded-lg shadow-2xl p-5 text-ink">
        <div className="flex items-center justify-between pb-3 border-b border-hairline-cool">
          <h3 className="font-semibold text-sm">
            {category ? t("TaxonomyModals.editCategory") : t("TaxonomyModals.addANewCategory")}
          </h3>
          <button onClick={onClose} className="text-ink-mute hover:text-ink">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="pt-4 space-y-3 text-xs">
          <div>
            <label className="block text-ink-mute mb-1 font-medium">{t("TaxonomyModals.categoryName")}</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
            />
          </div>
          <div>
            <label className="block text-ink-mute mb-1 font-medium">{t("TaxonomyModals.description")}</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 border border-hairline rounded-sm text-ink hover:bg-canvas-soft"
            >{t("BookFormModal.cancel")}</button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-primary hover:bg-primary-deep text-on-primary font-medium rounded-sm"
            >{t("TaxonomyModals.save")}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface AuthorModalProps {
  isOpen: boolean;
  onClose: () => void;
  author?: Author | null;
}

export const AuthorModal: React.FC<AuthorModalProps> = ({
  isOpen,
  onClose,
  author,
}) => {
  if (!isOpen) return null;

  return (
    <AuthorModalContent
      key={author?.id ?? "new"}
      onClose={onClose}
      author={author}
    />
  );
};

const AuthorModalContent: React.FC<{
  onClose: () => void;
  author?: Author | null;
}> = ({ onClose, author }) => {
  useLocale();
  const { createAuthor, updateAuthor } = useLibraryStore();
  const [name, setName] = useState(author?.name ?? "");
  const [bio, setBio] = useState(author?.bio || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (author) {
      await updateAuthor(author.id, { name, bio });
    } else {
      await createAuthor({ name, bio });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-canvas border border-hairline w-full max-w-sm rounded-lg shadow-2xl p-5 text-ink">
        <div className="flex items-center justify-between pb-3 border-b border-hairline-cool">
          <h3 className="font-semibold text-sm">
            {author ? t("TaxonomyModals.editAuthor") : t("TaxonomyModals.addANewAuthor")}
          </h3>
          <button onClick={onClose} className="text-ink-mute hover:text-ink">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="pt-4 space-y-3 text-xs">
          <div>
            <label className="block text-ink-mute mb-1 font-medium">{t("TaxonomyModals.authorName")}</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
            />
          </div>
          <div>
            <label className="block text-ink-mute mb-1 font-medium">{t("TaxonomyModals.shortBiography")}</label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 border border-hairline rounded-sm text-ink hover:bg-canvas-soft"
            >{t("BookFormModal.cancel")}</button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-primary hover:bg-primary-deep text-on-primary font-medium rounded-sm"
            >{t("TaxonomyModals.save")}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface PublisherModalProps {
  isOpen: boolean;
  onClose: () => void;
  publisher?: Publisher | null;
}

export const PublisherModal: React.FC<PublisherModalProps> = ({
  isOpen,
  onClose,
  publisher,
}) => {
  if (!isOpen) return null;

  return (
    <PublisherModalContent
      key={publisher?.id ?? "new"}
      onClose={onClose}
      publisher={publisher}
    />
  );
};

const PublisherModalContent: React.FC<{
  onClose: () => void;
  publisher?: Publisher | null;
}> = ({ onClose, publisher }) => {
  useLocale();
  const { createPublisher, updatePublisher } = useLibraryStore();
  const [name, setName] = useState(publisher?.name ?? "");
  const [address, setAddress] = useState(publisher?.address || "");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (publisher) {
      await updatePublisher(publisher.id, { name, address });
    } else {
      await createPublisher({ name, address });
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-canvas border border-hairline w-full max-w-sm rounded-lg shadow-2xl p-5 text-ink">
        <div className="flex items-center justify-between pb-3 border-b border-hairline-cool">
          <h3 className="font-semibold text-sm">
            {publisher ? t("TaxonomyModals.editPublisher") : t("TaxonomyModals.addANewPublisher")}
          </h3>
          <button onClick={onClose} className="text-ink-mute hover:text-ink">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="pt-4 space-y-3 text-xs">
          <div>
            <label className="block text-ink-mute mb-1 font-medium">{t("TaxonomyModals.publisherName")}</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
            />
          </div>
          <div>
            <label className="block text-ink-mute mb-1 font-medium">{t("TaxonomyModals.headOfficeAddress")}</label>
            <textarea
              rows={2}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3 py-1.5 border border-hairline rounded-sm focus:border-primary focus:outline-none bg-canvas"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-1.5 border border-hairline rounded-sm text-ink hover:bg-canvas-soft"
            >{t("BookFormModal.cancel")}</button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-primary hover:bg-primary-deep text-on-primary font-medium rounded-sm"
            >{t("TaxonomyModals.save")}</button>
          </div>
        </form>
      </div>
    </div>
  );
};
