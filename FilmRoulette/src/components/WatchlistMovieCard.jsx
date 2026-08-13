import FullStar from '../assets/star-icon.svg'
import HalfStar from '../assets/star-half-yellow-icon.svg'
import EmptyStar from '../assets/star-line-yellow-icon.svg'

const WatchlistMovieCard = ({movie, posterUrl}) => {
    const stars = [1,2,3,4,5]
    return (
        <div className='space-y-4 border border-gray-200 rounded-md p-4 w-54 max-w-xs items-center shadow-md'>
            <div className='movie-info-container '>
                <h2>{movie.title}</h2>
                <h4>{movie.year}</h4>
                <img src={posterUrl} ></img>
                <p>{movie.overview}</p>
            </div>
            <div className='rating-info-container flex'>
                {movie.rating != null 
                    ? (stars.map((_, index) => {
                        const isFull = index < movie.rating
                        return (                                           
                            <div key={index} >
                                <img width="30" src={isFull ? FullStar : EmptyStar}/>
                            </div>
                        )                            
                    }))
                    : (<p>unrated</p>)
                }
            </div>            
        </div>
    )
}

export default WatchlistMovieCard