import { LucideIcon } from "lucide-react";
import { authInput } from "../ui/styles"; 

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon: LucideIcon;
  error?: string;
}

export function AuthField({ label, icon: Icon, error, ...props }: AuthInputProps) {
  return (
    <div className="flex flex-col gap-1 w-full">
      <label className="text-xs font-bold text-gray-600 ml-1 tracking-wider">
        {label}
      </label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-4" />
        <input
          {...props}
          className={`${authInput} pl-10 ${
            error ? "border-red-500 ring-red-100" : "border-gray-200"
          }`}
        />
      </div>
      {error && (
        <span className="text-[10px] text-red-500 ml-1 font-medium italic">
          {error}
        </span>
      )}
    </div>
  );
}