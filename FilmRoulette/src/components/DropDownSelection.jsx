const DropDownSelection = ({name, value, onChange, options, loading}) => {
    return (
        <select
            name = {name}
            value = {value}
            onChange={onChange}
            disabled={loading}
            className="
                cursor-pointer 
                w-full
                max-w-md
                rounded-md
            "
        >
            <option value="">..or select a genre to spin</option>
            {options.map((option) => (
                <option key={option.id} value={option.id}>{option.name}</option>
            ))}
        </select>
    )
}

export default DropDownSelection