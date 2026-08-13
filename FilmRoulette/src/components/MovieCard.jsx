const MovieCard = ({title, year, posterUrl, overview}) => {
    return(
        <div className="flex flex-col items-center space-y-4 border border-gray-200 rounded-md w-164 p-4">
            <h2>{title}</h2>
            <h4>{year}</h4>
            <img src={posterUrl} width="250" ></img>
            <p>{overview}</p>
        </div>
    )
}

export default MovieCard;