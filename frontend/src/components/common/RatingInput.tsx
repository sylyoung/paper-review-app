interface Props {
  value: number
  onChange: (v: number) => void
  min?: number
  max: number
  labels?: Record<number, string>
  allowNA?: boolean
  naValue?: number
}

export default function RatingInput({
  value, onChange, min = 1, max, labels, allowNA, naValue = -999
}: Props) {
  const options = Array.from({ length: max - min + 1 }, (_, i) => min + i)
  return (
    <div className="flex flex-col gap-2">
      {options.map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={`flex items-start gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors ${
            value === n
              ? 'bg-blue-50 border-blue-500 text-blue-900'
              : 'border-gray-200 text-gray-700 hover:border-blue-300 hover:bg-gray-50'
          }`}
        >
          <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold mt-0.5 ${
            value === n ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600'
          }`}>
            {n}
          </span>
          {labels?.[n] && (
            <span className="text-sm leading-relaxed">{labels[n]}</span>
          )}
        </button>
      ))}
      {allowNA && (
        <button
          type="button"
          onClick={() => onChange(value === naValue ? 0 : naValue)}
          className={`flex items-center gap-3 rounded-lg border-2 px-4 py-3 text-left transition-colors ${
            value === naValue
              ? 'bg-gray-100 border-gray-500 text-gray-900'
              : 'border-gray-200 text-gray-500 hover:border-gray-400 hover:bg-gray-50'
          }`}
        >
          <span className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
            value === naValue ? 'bg-gray-500 text-white' : 'bg-gray-100 text-gray-500'
          }`}>
            N/A
          </span>
          <span className="text-sm">Not applicable</span>
        </button>
      )}
    </div>
  )
}
