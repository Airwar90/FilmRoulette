const SearchBar = ({type, placeholder, value, onChange, results, onClick}) => {
    return (
        <div className="w-full max-w-md">
            <input 
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                className="
                    w-full
                    max-w-md
                    rounded-md
                    bg-white
                    h-10
                    mt-5
                "
            >
            </input>   
            {results && results.length > 0 && (
                <ul>
                    {results.map((element) => {
                        return(<li key={element.id}><button onClick={()=>onClick(element)}><p>{element.title}</p></button></li>)                        
                    })}
                </ul>
            )}
        </div>
    )
}

export default SearchBar