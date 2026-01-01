interface IdeaInputProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
}

export function IdeaInput({ value, onChange, maxLength = 2000 }: IdeaInputProps) {
  return (
    <div>
      <label
        htmlFor="idea"
        className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2"
      >
        Your Product Idea
      </label>
      <textarea
        id="idea"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Describe your product idea... It can be vague! For example: 'A tool that helps developers share code snippets'"
        className="w-full h-32 px-4 py-3 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent resize-none"
        required
        minLength={10}
        maxLength={maxLength}
      />
      <p className="mt-1 text-xs text-zinc-500">
        {value.length}/{maxLength} characters
      </p>
    </div>
  );
}
