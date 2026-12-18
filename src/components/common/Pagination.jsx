import { ChevronLeft, ChevronRight } from "lucide-react";

const buildPageNumbers = (currentPage, totalPages) => {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);

  if (start > 2) pages.push("...");
  for (let i = start; i <= end; i += 1) {
    pages.push(i);
  }
  if (end < totalPages - 1) pages.push("...");
  pages.push(totalPages);

  return pages;
};

const Pagination = ({
  currentPage,
  totalItems,
  pageSize = 9,
  onPageChange,
  scrollOnChange = true
}) => {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const pages = buildPageNumbers(currentPage, totalPages);

  const handleSelect = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === currentPage) {
      return;
    }
    onPageChange(nextPage);
    if (scrollOnChange) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div className="mt-8 pt-5 border-t border-[#f0dff2] flex flex-col sm:flex-row items-center justify-between gap-4">
      <p className="text-sm text-[#5b4d66]">
        Showing <strong className="text-[#2d123f]">{startItem}</strong>–
        <strong className="text-[#2d123f]">{endItem}</strong> of{" "}
        <strong className="text-[#2d123f]">{totalItems}</strong>
      </p>

      <div className="flex items-center flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => handleSelect(currentPage - 1)}
          disabled={currentPage === 1}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#f0dff2] bg-white text-sm font-medium text-[#2d123f] hover:bg-[#fdf3f9] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft size={16} />
          <span>Prev</span>
        </button>

        {pages.map((page, idx) =>
          page === "..." ? (
            <span key={`ellipsis-${idx}`} className="px-2 text-slate-400">
              ...
            </span>
          ) : (
            <button
              type="button"
              key={page}
              onClick={() => handleSelect(page)}
              className={`min-w-9 h-9 px-2.5 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${
                page === currentPage
                  ? "text-white shadow-xs"
                  : "bg-white border border-[#f0dff2] text-[#2d123f] hover:bg-[#fdf3f9]"
              }`}
              style={
                page === currentPage
                  ? {
                      background:
                        "linear-gradient(135deg, #8b2fc9 0%, #db2777 100%)"
                    }
                  : undefined
              }
            >
              {page}
            </button>
          )
        )}

        <button
          type="button"
          onClick={() => handleSelect(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-[#f0dff2] bg-white text-sm font-medium text-[#2d123f] hover:bg-[#fdf3f9] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
};

export default Pagination;
