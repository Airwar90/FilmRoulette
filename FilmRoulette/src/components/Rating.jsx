import FullStar from '../assets/star-icon.svg'
import HalfStar from '../assets/star-half-yellow-icon.svg'
import EmptyStar from '../assets/star-line-yellow-icon.svg'

const Rating = ({rating, onRating}) => {
    const stars = [1,2,3,4,5]
    return (
        <div className='flex'>
            {stars.map((_, index) => {
                const isFull = index < rating
                return (                                           
                    <div key={index} onClick={() => onRating(index + 1)}>
                        <img width="30" src={isFull ? FullStar : EmptyStar}/>
                    </div>
                )
                
            })}
        </div>
    )
}

export default Rating