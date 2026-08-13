const SpinButton = ({handleSpin}) => {
    return(
        <button className="
            bg-purple-700 
            font-bold text-white 
            cursor-pointer
            px-6 py-2
            max-w-md
            rounded-md
        "
            onClick={handleSpin}
        >Spin</button>
    )
    
}

export default SpinButton