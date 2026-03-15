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
    <div className="flex flex-wrap gap-2 items-center">
      {options.map(n => (
        <button
          key={n}
          type="button"
          onClick={() => onChange(n)}
          className={`w-9 h-9 rounded-full border-2 text-sm font-semibold transition-colors ${
            value === n
              ? 'bg-blue-600 border-blue-600 text-white'
              : 'border-gray-300 text-gray-600 hover:border-blue-400'
          }`}
          title={labels?.[n]}
        >
          {n}
        </button>
      ))}
      {allowNA && (
        <button
          type="button"
          onClick={() => onChange(value === naValue ? 0 : naValue)}
          className={`px-3 h-9 rounded-full border-2 text-sm font-semibold transition-colors ${
            value === naValue
              ? 'bg-gray-500 border-gray-500 text-white'
              : 'border-gray-300 text-gray-600 hover:border-gray-400'
          }`}
        >
          N/A
        </button>
      )}
    </div>
  )
}
