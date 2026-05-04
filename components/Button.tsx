interface ButtonProps {
  children: React.ReactNode;  
  bgColor?: string; 
}

export const Button = ({ children, bgColor = "emerald-200" }: ButtonProps) => {
  return (
    <button 
      className={`border border-red-200 py-2 w-40 rounded-xl bg-${bgColor}`}
    >
      {children}
    </button>
  );
};