import React from "react";
import { ChevronDown } from "lucide-react";

interface ExpandableSectionProps {
    title: string;
    children: React.ReactNode;
    id: string;
    isExpanded: boolean;
    onToggle: () => void;
}

const ExpandableSection = ({
    title,
    children,
    id,
    isExpanded,
    onToggle,
}: ExpandableSectionProps) => (
    <div className="border border-secondary/20 rounded-lg overflow-hidden mb-3">
        <button
            onClick={onToggle}
            className="w-full p-4 flex items-center justify-between bg-gradient-to-r from-secondary/5 to-accent/5 hover:from-secondary/10 hover:to-accent/10 transition-colors"
            type="button"
        >
            <span className="font-semibold text-foreground">{title}</span>
            <ChevronDown
                className={`w-5 h-5 text-primary transition-transform duration-300 ${
                    isExpanded ? "rotate-180" : ""
                }`}
            />
        </button>
        {isExpanded && (
            <div className="p-4 bg-white/50 border-t border-secondary/20 animate-fade-in">
                {children}
            </div>
        )}
    </div>
);

export default ExpandableSection;
