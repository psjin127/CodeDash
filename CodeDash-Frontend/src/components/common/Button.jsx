const Button = ({ children, className = "", ...props }) => {
  return (
    <button
      className={`w-full rounded-2xl bg-gradient-to-r from-blue-700 to-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition-all duration-200 hover:scale-[0.98] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};

export default Button;