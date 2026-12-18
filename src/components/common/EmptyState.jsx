import { SearchX } from "lucide-react";

const EmptyState = ({
  title = "No Results Found",
  message = "Try adjusting your search or filter criteria."
}) => {
  return (
    <div className="bg-white border border-purple-100 rounded-2xl p-10 text-center shadow-sm">
      <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center">
        <SearchX size={24} />
      </div>
      <h3 className="text-lg font-bold text-gray-900 mb-1">{title}</h3>
      <p className="text-sm text-gray-500 max-w-md mx-auto">{message}</p>
    </div>
  );
};

export default EmptyState;
