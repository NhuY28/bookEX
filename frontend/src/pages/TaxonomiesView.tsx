import { t, useLocale } from "../locales";
import React, { useEffect, useState } from "react";
import type { Category, Author, Publisher } from "../types";
import { useLibraryStore } from "../store/libraryStore";
import { useAuthStore } from "../store/authStore";
import {
  Tag,
  Users,
  Building,
  Plus,
  Edit2,
  Trash2,
  BookCopy,
} from "lucide-react";
import {
  CategoryModal,
  AuthorModal,
  PublisherModal,
} from "../components/TaxonomyModals";

export const TaxonomiesView: React.FC = () => {
  useLocale();
  const {
    categories,
    authors,
    publishers,
    fetchCategories,
    fetchAuthors,
    fetchPublishers,
    deleteCategory,
    deleteAuthor,
    deletePublisher,
  } = useLibraryStore();

  const { user } = useAuthStore();
  const isAdmin = user?.role === "ADMIN";

  const [activeTab, setActiveTab] = useState<
    "categories" | "authors" | "publishers"
  >("categories");

  // Modals state
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(
    null,
  );

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);

  const [pubModalOpen, setPubModalOpen] = useState(false);
  const [selectedPublisher, setSelectedPublisher] = useState<Publisher | null>(
    null,
  );

  useEffect(() => {
    fetchCategories();
    fetchAuthors();
    fetchPublishers();
  }, [fetchCategories, fetchAuthors, fetchPublishers]);

  return (
    <div className="space-y-5 animate-in fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-hairline">
        <div>
          <h2 className="text-xl font-bold text-ink tracking-tight">{t("TaxonomiesView.categoriesPublishing")}</h2>
          <p className="text-xs text-ink-mute">{t("TaxonomiesView.manageCategoriesAuthorInformationAndPublishers")}</p>
        </div>

        {isAdmin && (
          <div className="flex items-center gap-2">
            {activeTab === "categories" && (
              <button
                onClick={() => {
                  setSelectedCategory(null);
                  setCatModalOpen(true);
                }}
                className="px-3.5 py-2 bg-primary hover:bg-primary-deep text-on-primary font-semibold text-xs rounded-sm transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t("TaxonomiesView.addCategory")}</span>
              </button>
            )}
            {activeTab === "authors" && (
              <button
                onClick={() => {
                  setSelectedAuthor(null);
                  setAuthModalOpen(true);
                }}
                className="px-3.5 py-2 bg-primary hover:bg-primary-deep text-on-primary font-semibold text-xs rounded-sm transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t("TaxonomiesView.addAuthor")}</span>
              </button>
            )}
            {activeTab === "publishers" && (
              <button
                onClick={() => {
                  setSelectedPublisher(null);
                  setPubModalOpen(true);
                }}
                className="px-3.5 py-2 bg-primary hover:bg-primary-deep text-on-primary font-semibold text-xs rounded-sm transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>{t("TaxonomiesView.addPublisher")}</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-hairline overflow-x-auto whitespace-nowrap pb-0.5">
        <button
          onClick={() => setActiveTab("categories")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === "categories"
              ? "border-primary text-ink"
              : "border-transparent text-ink-mute hover:text-ink"
          }`}
        >
          <Tag className="w-3.5 h-3.5" />
          <span>{t("TaxonomiesView.categories")}{categories.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("authors")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === "authors"
              ? "border-primary text-ink"
              : "border-transparent text-ink-mute hover:text-ink"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          <span>{t("BookFormModal.authors")}{authors.length})</span>
        </button>

        <button
          onClick={() => setActiveTab("publishers")}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors cursor-pointer ${
            activeTab === "publishers"
              ? "border-primary text-ink"
              : "border-transparent text-ink-mute hover:text-ink"
          }`}
        >
          <Building className="w-3.5 h-3.5" />
          <span>{t("TaxonomiesView.publishers")}{publishers.length})</span>
        </button>
      </div>

      {/* Tab 1: Categories */}
      {activeTab === "categories" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {categories.map((cat) => (
            <div
              key={cat.id}
              className="p-4 bg-canvas border border-hairline rounded-sm flex items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <h4 className="font-semibold text-sm text-ink">{cat.name}</h4>
                <p className="text-ink-mute text-[11px] line-clamp-2">
                  {cat.description || t("TaxonomiesView.noDescriptionAvailable")}
                </p>
                <div className="pt-2 flex items-center gap-1.5 text-ink-mute text-[10px]">
                  <BookCopy className="w-3 h-3 text-primary-deep" />
                  <span>{cat._count?.books || 0}{t("TaxonomiesView.linkedBooks")}</span>
                </div>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setSelectedCategory(cat);
                      setCatModalOpen(true);
                    }}
                    className="p-1.5 text-ink-mute hover:text-ink hover:bg-canvas-soft rounded-xs transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(t("TaxonomiesView.deleteCategory", { value0: cat.name }))) {
                        deleteCategory(cat.id);
                      }
                    }}
                    className="p-1.5 text-accent-tomato hover:bg-accent-tomato/10 rounded-xs transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 2: Authors */}
      {activeTab === "authors" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {authors.map((auth) => (
            <div
              key={auth.id}
              className="p-4 bg-canvas border border-hairline rounded-sm flex items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <h4 className="font-semibold text-sm text-ink">{auth.name}</h4>
                <p className="text-ink-mute text-[11px] line-clamp-2">
                  {auth.bio || t("TaxonomiesView.noBiographyAvailable")}
                </p>
                <div className="pt-2 flex items-center gap-1.5 text-ink-mute text-[10px]">
                  <BookCopy className="w-3 h-3 text-primary-deep" />
                  <span>{auth._count?.books || 0}{t("TaxonomiesView.worksInTheLibrary")}</span>
                </div>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setSelectedAuthor(auth);
                      setAuthModalOpen(true);
                    }}
                    className="p-1.5 text-ink-mute hover:text-ink hover:bg-canvas-soft rounded-xs transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(t("TaxonomiesView.deleteAuthor", { value0: auth.name }))) {
                        deleteAuthor(auth.id);
                      }
                    }}
                    className="p-1.5 text-accent-tomato hover:bg-accent-tomato/10 rounded-xs transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Publishers */}
      {activeTab === "publishers" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {publishers.map((pub) => (
            <div
              key={pub.id}
              className="p-4 bg-canvas border border-hairline rounded-sm flex items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <h4 className="font-semibold text-sm text-ink">{pub.name}</h4>
                <p className="text-ink-mute text-[11px] line-clamp-2">
                  {pub.address || t("TaxonomiesView.noHeadOfficeAddressAvailable")}
                </p>
                <div className="pt-2 flex items-center gap-1.5 text-ink-mute text-[10px]">
                  <BookCopy className="w-3 h-3 text-primary-deep" />
                  <span>{pub._count?.books || 0}{t("TaxonomiesView.publishedTitles")}</span>
                </div>
              </div>

              {isAdmin && (
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => {
                      setSelectedPublisher(pub);
                      setPubModalOpen(true);
                    }}
                    className="p-1.5 text-ink-mute hover:text-ink hover:bg-canvas-soft rounded-xs transition-colors"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      if (window.confirm(t("TaxonomiesView.deletePublisher", { value0: pub.name }))) {
                        deletePublisher(pub.id);
                      }
                    }}
                    className="p-1.5 text-accent-tomato hover:bg-accent-tomato/10 rounded-xs transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Modals */}
      <CategoryModal
        isOpen={catModalOpen}
        onClose={() => setCatModalOpen(false)}
        category={selectedCategory}
      />
      <AuthorModal
        isOpen={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        author={selectedAuthor}
      />
      <PublisherModal
        isOpen={pubModalOpen}
        onClose={() => setPubModalOpen(false)}
        publisher={selectedPublisher}
      />
    </div>
  );
};
