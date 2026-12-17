import { useEffect, useMemo, useState } from "react";

import { BookOpen, FolderOpen, Layers } from "lucide-react";

import { getActiveResourceCategories } from "../../services/ResourcecategoryService";
import { getActiveResources } from "../../services/resourceService";
import ResourceCard from "../../pages/resources/ResourceCard";
import DirectoryFilterBar from "../../components/common/DirectoryFilterBar";
import Pagination from "../../components/common/Pagination";

import "./resources.css";

const PAGE_SIZE = 9;

const Resources = () => {
  const [resources, setResources] = useState([]);
  const [categories, setCategories] = useState([]);
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [resourcesRes, categoriesRes] = await Promise.all([
          getActiveResources(),
          getActiveResourceCategories()
        ]);

        const resourceList = Array.isArray(resourcesRes?.data)
          ? resourcesRes.data
          : Array.isArray(resourcesRes)
            ? resourcesRes
            : [];
        const categoryList = Array.isArray(categoriesRes?.data)
          ? categoriesRes.data
          : Array.isArray(categoriesRes)
            ? categoriesRes
            : [];

        setResources(resourceList);
        setCategories(categoryList);
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            "Failed to load resources. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredResources = useMemo(() => {
    const term = search.trim().toLowerCase();
    return resources.filter((resource) => {
      const catId = resource.category?._id || resource.category;
      const matchesCategory =
        activeCategory === "all" || catId === activeCategory;

      const matchesSearch =
        term === "" ||
        (resource.title || "").toLowerCase().includes(term) ||
        (resource.description || "").toLowerCase().includes(term);

      return matchesCategory && matchesSearch;
    });
  }, [resources, activeCategory, search]);

  const paginatedResources = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filteredResources.slice(start, start + PAGE_SIZE);
  }, [filteredResources, currentPage]);

  const categoryOptions = useMemo(
    () => [
      { value: "all", label: "All Resources", count: resources.length },
      ...categories.map((cat) => ({
        value: cat._id,
        label: cat.categoryName,
        count: resources.filter(
          (r) => (r.category?._id || r.category) === cat._id
        ).length
      }))
    ],
    [categories, resources]
  );

  return (
    <div className="cp-page">
      <div className="cp-container">
        <div className="cp-hero-card">
          <div>
            <span className="cp-eyebrow-pill">
              <BookOpen size={13} />
              <span>Study Guides &amp; Tools</span>
            </span>
            <h1 className="cp-hero-title">
              Curated <span>Learning Resources</span>
            </h1>
            <p className="cp-hero-desc">
              Curated articles, videos, guides and tools to help you plan your
              next step.
            </p>
          </div>

          <aside className="cp-hero-stats" aria-label="Resources summary">
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <BookOpen size={20} />
              </div>
              <div>
                <strong>{resources.length}+</strong>
                <span>Resources</span>
              </div>
            </div>
            <div className="cp-hero-stat-tile">
              <div className="cp-hero-stat-icon">
                <Layers size={20} />
              </div>
              <div>
                <strong>{categories.length}</strong>
                <span>Categories</span>
              </div>
            </div>
          </aside>
        </div>

        <DirectoryFilterBar
          searchValue={search}
          onSearchChange={(val) => {
            setSearch(val);
            setCurrentPage(1);
          }}
          searchPlaceholder="Search articles, video guides, or study tools..."
          options={categoryOptions}
          activeValue={activeCategory}
          onSelectOption={(catId) => {
            setActiveCategory(catId);
            setCurrentPage(1);
          }}
          hasActiveFilters={
            Boolean(search.trim()) || activeCategory !== "all"
          }
          onReset={() => {
            setSearch("");
            setActiveCategory("all");
            setCurrentPage(1);
          }}
        />

      {loading && (
        <div className="resource-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="resource-skeleton" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div className="state-box error">
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && filteredResources.length === 0 && (
        <div className="state-box empty">
          <FolderOpen size={40} />
          <p className="title">No resources found</p>
          <p className="hint">Try a different category or search term.</p>
        </div>
      )}

      {!loading && !error && filteredResources.length > 0 && (
        <>
          <div className="resource-grid">
            {paginatedResources.map((resource) => (
              <ResourceCard key={resource._id} resource={resource} />
            ))}
          </div>
          <Pagination
            currentPage={currentPage}
            totalItems={filteredResources.length}
            pageSize={PAGE_SIZE}
            onPageChange={setCurrentPage}
          />
        </>
      )}
      </div>
    </div>
  );
};

export default Resources;
