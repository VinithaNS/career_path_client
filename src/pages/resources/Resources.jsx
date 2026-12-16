import { useEffect, useMemo, useState } from "react";

import { Search, FolderOpen } from "lucide-react";

import { getActiveResourceCategories } from "../../services/ResourcecategoryService";
import { getActiveResources } from "../../services/resourceService";
import ResourceCard from "../../pages/resources/ResourceCard";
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

  return (
    <div className="page-wrap">
      <div className="page-head">
        <h1>Learning Resources</h1>
        <p>
          Curated articles, videos, guides and tools to help you plan your next
          step.
        </p>
      </div>

      <div className="search-row">
        <Search size={16} />
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Search resources..."
        />
      </div>

      <div className="filter-pills">
        <button
          onClick={() => {
            setActiveCategory("all");
            setCurrentPage(1);
          }}
          className={`pill ${activeCategory === "all" ? "active" : ""}`}
        >
          All Resources
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => {
              setActiveCategory(cat._id);
              setCurrentPage(1);
            }}
            className={`pill ${activeCategory === cat._id ? "active" : ""}`}
          >
            {cat.categoryName}
          </button>
        ))}
      </div>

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
  );
};

export default Resources;
