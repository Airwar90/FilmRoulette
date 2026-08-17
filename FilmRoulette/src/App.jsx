import { useEffect, useState } from 'react'
import  MovieCard from './components/MovieCard'
import SpinButton from './components/SpinButton'
import DropDownSelection from './components/DropDownSelection'
import SearchBar from './components/SearchBar'
import Rating from './components/Rating'
import WatchlistMovieCard from './components/WatchlistMovieCard'
import './App.css'


const read_token = import.meta.env.VITE_TMDB_READ_TOKEN
const image_base_path = import.meta.env.VITE_TMDB_IMAGE_BASE_URL
function App() {
  const [selectedMovie, setSelectedMovie] = useState(null)
  const [movies, setMovies]= useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)  
  const [genres, setGenres] = useState([])
  const [selectedGenre, setSelectedGenre] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("")
  const [searchResults, setSearchResults] = useState(null)
  const [viewResultPane, setViewResultsPane] = useState(false)
  const [addedMovies, setAddedMovies] = useState([])
  const [watchlist, setWatchlist] = useState([])

  function handleSpin(){
    var movieOptionsArray = movies.concat(addedMovies)

    var options = movieOptionsArray.length
    let oldSelection = selectedMovie;
    let newSelection = movieOptionsArray[Math.floor(Math.random()*options)]

    if(movieOptionsArray.length > 1 && oldSelection?.id === newSelection.id ) {
      while(oldSelection?.id === newSelection.id) {
        newSelection = movieOptionsArray[Math.floor(Math.random()*options)]        
      }
    }
    setSelectedMovie(newSelection)       
  }

  function handleGenreSelection(e) {
    setSelectedGenre(e.target.value)
    setSelectedMovie(null)
  }

  function handleInputChange(e) {
    setSearchTerm(e.target.value)
  }

  function handleSearchResultClick(movie) {       
    if (!addedMovies.some(m => m.id === movie.id)) {
      setAddedMovies([...addedMovies, movie])
    }   
    setSearchResults(searchResults.filter((m) => m.id !== movie.id))
  }

  async function handleWatchedCheck(e){    
    if (e.target.checked) {
      const entry = {
        id: selectedMovie.id,
        title: selectedMovie.title,
        year: selectedMovie.release_date,
        poster_path: selectedMovie.poster_path,
        rating: null
      }
      try {
        const response = await fetch('http://localhost:5000/watchlist', {
          method: 'POST',
          headers: {
            'Content-Type': "application/json"
          },
          body: JSON.stringify(entry)        
        })
        if(!response.ok) throw new Error(`Failed to add movie to watchlist: ${response.status}`)
        await getWatchlist()
      } catch (err) {
        setError(err.message)
      }
      
    } else {
      try {
        const response = await fetch(`http://localhost:5000/watchlist/${selectedMovie.id}`, {
          method: 'DELETE'
        })
        if(!response.ok) throw new Error(`Failed to remove movie from watchlist: ${response.status}`)
        await getWatchlist()
      } catch (err) {
        setError(err.message)
      }
    }    
  }

  async function onRating(rating) {       
    try{
      const response = await fetch(`http://localhost:5000/watchlist/${selectedMovie.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({rating})
      })
      if(!response.ok) throw new Error(`Failed to add rating to movie: ${response.status}`)
      await getWatchlist()
    } catch (err) {
      setError(err.message) 
    }
  }

  async function getWatchlist(){
    try{
      const response = await fetch('http://localhost:5000/watchlist')
      if(!response.ok) throw new Error(`Failed to load watchlist: ${response.status}`)
      const data = await response.json()
      console.log(data)
      setWatchlist(data)
    } catch (err) {
      setError(err.message)
    }      
  }

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm)
    }, 500)
    return () => clearTimeout(timeoutId)
  }, [searchTerm])

  useEffect(() => {
    async function loadGenres() {
      try {
        const response = await fetch('https://api.themoviedb.org/3/genre/movie/list?language=en', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${read_token}`,
            'Content-Type': 'application/json'
          }
        })
        if(!response.ok) {
          throw new Error(`Failed to fetch genres from TMDB: ${response.status}`)
        }
        const data = await response.json()
        setGenres(data.genres)
      } catch (err) {
        setError(err.message)
      }
    }
    getWatchlist()
    loadGenres()    
  }, [])

  useEffect(()=> {
    if(debouncedSearchTerm.trim() === ""){
      setSearchResults(null)
      setViewResultsPane(false)
      return
    }
    async function handleSearch() {
      try{
        const response = await fetch(`https://api.themoviedb.org/3/search/movie?query=${debouncedSearchTerm}&include_adult=false&language=en-US&page=1`,{
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${read_token}`,
            'Content-Type': 'application/json'
          }
        })
        if(!response.ok){
          throw new Error(`Failed to fetch searched title from TMDB: ${response.status}`)
        }
        const data = await response.json()
        setSearchResults(data.results)
      } catch(err) {
        setError(err.message)        
      }
    }
    handleSearch()
  }, [debouncedSearchTerm])

  useEffect(()=>{
    async function loadMovies() {
      setLoading(true)
      setError(null)
      try {
        let response
        let fetchUrl = "https://api.themoviedb.org/3/discover/movie?include_adult=false&include_video=false&language=en-US&page=1&sort_by=popularity.desc"
        if(selectedGenre !== ""){
          fetchUrl = fetchUrl.concat(`&with_genres=${selectedGenre}`)            
        } 
        response = await fetch(fetchUrl, {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${read_token}`,
            'Content-Type': 'application/json'
          }
        })

        if(!response.ok) {
            throw new Error(`Failed to fetch movies from TMDB: ${response.status}`)
          }
          const data = await response.json();
          setMovies(data.results)             
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }
    loadMovies();
  }, [selectedGenre]) 

  const isWatched = watchlist.some(entry => entry.id === selectedMovie?.id)
  const watchedEntry = watchlist.find(entry => entry.id === selectedMovie?.id)

  return (
    <div className='h-screen flex flex-col'>   
      <div id='roulette-container' 
        className='flex-2 min-h-0 flex flex-col items-center gap-4 overflow-y-auto p-5'>
        {loading && <p>Loading movies from TMDB...</p>}
        {error && <p>Something went wrong: {error} </p>}
        <SearchBar
          type = "text"
          placeholder="What titles do you want to add to the roulette?"
          value={searchTerm}
          onChange={handleInputChange} 
          results = {searchResults}  
          onClick = {handleSearchResultClick}     
        />
        
        <DropDownSelection
          name='Genre Selection'
          value={selectedGenre}
          onChange={handleGenreSelection}
          options={genres}
          loading={loading}
        />
        {!loading && !error && (
          <>
            <SpinButton 
              handleSpin={handleSpin} 
            ></SpinButton>
            {selectedMovie && (
              <div className='flex flex-col items-center'>
                <MovieCard
                  title={selectedMovie.title}
                  year={selectedMovie.release_date}
                  posterUrl={`${image_base_path}/w500${selectedMovie.poster_path}`}
                  overview={selectedMovie.overview}
                />
                <div>
                  <input type="checkbox" id={selectedMovie.id} name={selectedMovie.title} checked={isWatched} onChange={handleWatchedCheck}/>
                  <label htmlFor={selectedMovie.id}>Watched</label>
                  {isWatched && (
                    <Rating 
                      rating={watchedEntry?.rating ?? 0}
                      onRating={onRating}
                    />
                  )}
                </div>
              </div>
            )}
          </>
        )
        }
      </div>
      <div id='watchlist-container' className='flex-1 min-h-0 overflow-y-auto content-start md:content-around space-y-4 border border-gray-200 p-5'>
        <h2>Watchlist: </h2>
        <div className='flex flex-wrap gap-4 p-4'>
          {watchlist.length === 0 
            ? (<p>No movies added to watchlist</p>) 
            : watchlist.map((movie) => <WatchlistMovieCard key={movie.id} movie={movie} posterUrl={`${image_base_path}/w500${movie.poster_path}`}/>)
          }
        </div>
      </div>
      
    </div>
  )
}

export default App