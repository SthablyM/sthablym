import { useState, useRef } from 'react'
import html2canvas from 'html2canvas'
import './PosterEditor.css'

const STORAGE_KEY = 'sthablym-poster-projects'
const OLD_STORAGE_KEY = 'sthablym-poster-design'

const defaultPoster = {
  title: 'KIDS FESTIVAL',
  tagline: 'A DAY FULL OF FUN!',
  activities: 'GAMES · MUSIC · TREATS',
  date: 'Coming soon',
  time: 'Coming soon',
  venue: 'Venue to be announced'
}

const defaultDesign = {
  poster: defaultPoster,
  posterImage: null,
  imageSize: 80,
  imagePosition: 'center',
  titleColor: '#25345B',
  titleSize: 36,
  backgroundColor: '#FFF9EC'
}

// Load existing projects and migrate the old single draft


const loadWorkspace = () => {
  try {
    const savedProjects = localStorage.getItem(STORAGE_KEY)

    // If a project list exists, use it even when empty.
    // This prevents deleted projects from returning.
    if (savedProjects !== null) {
      const parsedProjects = JSON.parse(savedProjects)

      if (Array.isArray(parsedProjects)) {
        return parsedProjects
      }

      return []
    }

    // Only migrate the old poster if no project list exists.
    const oldDraft = localStorage.getItem(OLD_STORAGE_KEY)

    if (oldDraft) {
      const migratedProject = {
        id: 'legacy-kids-festival',
        name: 'My Kids Festival Poster',
        poster: JSON.parse(oldDraft),
        posterImage: null,
        imageSize: 80,
        imagePosition: 'center',
        titleColor: '#25345B',
        titleSize: 36,
        backgroundColor: '#FFF9EC',
        updatedAt: new Date().toISOString()
      }

      const migratedProjects = [migratedProject]

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(migratedProjects)
      )

      return migratedProjects
    }

    return []

  } catch (error) {
    console.error('Could not load projects:', error)
    return []
  }
}

function PosterEditor() {
  const posterRef = useRef(null)

  const [projects, setProjects] = useState(loadWorkspace)

  const [activeProjectId, setActiveProjectId] = useState(
    () => projects[0]?.id || null
  )

  const activeProject = projects.find(
    project => project.id === activeProjectId
  )

  const [projectName, setProjectName] = useState(
    activeProject?.name || ''
  )

  const [poster, setPoster] = useState(
    activeProject?.poster || defaultPoster
  )

  const [posterImage, setPosterImage] = useState(
    activeProject?.posterImage || null
  )

  const [imageSize, setImageSize] = useState(
    activeProject?.imageSize ?? 80
  )

  const [imagePosition, setImagePosition] = useState(
    activeProject?.imagePosition || 'center'
  )

  const [titleColor, setTitleColor] = useState(
    activeProject?.titleColor || '#25345B'
  )

  const [titleSize, setTitleSize] = useState(
    activeProject?.titleSize ?? 36
  )

  const [backgroundColor, setBackgroundColor] = useState(
    activeProject?.backgroundColor || '#FFF9EC'
  )

  // Save project list to browser storage
  const persistProjects = (updatedProjects) => {
  console.log('PROJECTS BEING SAVED:', updatedProjects)

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedProjects)
  )

  console.log(
    'PROJECTS IN STORAGE:',
    localStorage.getItem(STORAGE_KEY)
  )

  setProjects(updatedProjects)
}

  // Change poster text
  const updatePoster = (field, value) => {
    setPoster(previous => ({
      ...previous,
      [field]: value
    }))
  }

  // Upload image
  const handleImageUpload = (event) => {
    const file = event.target.files[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file.')
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      setPosterImage(reader.result)
    }

    reader.readAsDataURL(file)
  }

  // Create a new project
  const createNewProject = () => {
    setActiveProjectId(null)
    setProjectName('')

    setPoster(defaultPoster)
    setPosterImage(null)
    setImageSize(80)
    setImagePosition('center')
    setTitleColor('#25345B')
    setTitleSize(36)
    setBackgroundColor('#FFF9EC')

    alert('New poster project created. Give it a name and save it.')
  }

  // Save current project
  const saveDesign = () => {
    console.log('SAVE DESIGN FUNCTION STARTED')
    const name = projectName.trim()

    if (!name) {
      alert('Please enter a name for this customer project.')
      return
    }

    const projectId = activeProjectId || (
      'project-' + Date.now()
    )

    const completeDesign = {
      id: projectId,
      name,
      poster,
      posterImage,
      imageSize,
      imagePosition,
      titleColor,
      titleSize,
      backgroundColor,
      updatedAt: new Date().toISOString()
    }

    try {
      const existingIndex = projects.findIndex(
        project => project.id === projectId
      )

      let updatedProjects

      if (existingIndex >= 0) {
        updatedProjects = [...projects]
        updatedProjects[existingIndex] = completeDesign
      } else {
        updatedProjects = [...projects, completeDesign]
      }

      persistProjects(updatedProjects)

      setActiveProjectId(projectId)

      alert('Project "' + name + '" saved successfully!')

    } catch (error) {
      console.error('Project saving failed:', error)

      alert(
        'Unable to save project: ' + error.message
      )
    }
  }

  // Open an existing project
  const openProject = (project) => {
    setActiveProjectId(project.id)
    setProjectName(project.name)

    setPoster(project.poster || defaultPoster)
    setPosterImage(project.posterImage || null)
    setImageSize(project.imageSize ?? 80)
    setImagePosition(project.imagePosition || 'center')
    setTitleColor(project.titleColor || '#25345B')
    setTitleSize(project.titleSize ?? 36)
    setBackgroundColor(project.backgroundColor || '#FFF9EC')
  }

  // Delete an individual project
  const deleteProject = (projectId) => {
    const project = projects.find(
      item => item.id === projectId
    )

    if (!project) return

    const confirmed = window.confirm(
      'Delete "' + project.name + '"? This cannot be undone.'
    )

    if (!confirmed) return

    const updatedProjects = projects.filter(
      item => item.id !== projectId
    )

    try {
      persistProjects(updatedProjects)

      if (activeProjectId === projectId) {
  setActiveProjectId(null)
  setProjectName('')

  setPoster({
    title: '',
    tagline: '',
    activities: '',
    date: '',
    time: '',
    venue: ''
  })

  setPosterImage(null)
  setImageSize(80)
  setImagePosition('center')
  setTitleColor('#25345B')
  setTitleSize(36)
  setBackgroundColor('#FFF9EC')
}

      alert('Project deleted.')

    } catch (error) {
      console.error('Project deletion failed:', error)
      alert('Unable to delete project.')
    }
  }

  // Reset current poster without deleting saved projects
  const resetDesign = () => {
    const confirmed = window.confirm(
      'Reset the current poster? Save it first if you want to keep your changes.'
    )

    if (!confirmed) return

    setPoster(defaultPoster)
    setPosterImage(null)
    setImageSize(80)
    setImagePosition('center')
    setTitleColor('#25345B')
    setTitleSize(36)
    setBackgroundColor('#FFF9EC')

    alert('Current poster has been reset.')
  }

  // Download poster
  const downloadPoster = async () => {
    if (!posterRef.current) return

    try {
      await document.fonts.ready

      const canvas = await html2canvas(posterRef.current, {
        scale: 4,
        backgroundColor,
        useCORS: true,
        logging: false,
        width: posterRef.current.scrollWidth,
        height: posterRef.current.scrollHeight
      })

      const image = canvas.toDataURL('image/png')

      const link = document.createElement('a')
      link.href = image
      link.download = (
        (projectName.trim() || 'sthablym-poster')
          .replace(/[^a-z0-9]/gi, '-')
          .toLowerCase() + '.png'
      )

      link.click()

    } catch (error) {
      console.error('Poster download failed:', error)
      alert('Unable to download poster. Please try again.')
    }
  }

  return (
    <section className="poster-editor">

      <div className="poster-editor-heading">
        <p>STHABLYM CREATIVE STUDIO</p>
        <h2>Design workspace</h2>
        <span>Create and manage customer poster projects.</span>
      </div>

      {/* PROJECT MANAGER */}
      <div className="poster-project-manager">

        <div className="poster-project-manager-heading">
          <div>
            <h3>My Customer Projects</h3>
            <p>
              Your saved poster designs are stored separately.
            </p>
          </div>

          <button
            type="button"
            onClick={createNewProject}
            className="new-poster-project-button"
          >
            + New Project
          </button>
        </div>

        <div className="poster-project-name-input">
          <label>Customer / Project Name</label>

          <input
            type="text"
            value={projectName}
            onChange={event =>
              setProjectName(event.target.value)
            }
            placeholder="e.g. Garage Promotion"
          />
        </div>

        <div className="poster-project-list">

          {projects.length === 0 ? (
            <p className="no-poster-projects">
              No saved projects yet. Create your first poster project.
            </p>
          ) : (
            projects.map(project => (
              <div
                className={`poster-project-item ${
                  activeProjectId === project.id
                    ? 'active'
                    : ''
                }`}
                key={project.id}
              >
                <div>
                  <strong>{project.name}</strong>

                  <small>
                    Last saved: {new Date(
                      project.updatedAt
                    ).toLocaleString()}
                  </small>
                </div>

                <div className="poster-project-actions">

                  <button
                    type="button"
                    onClick={() => openProject(project)}
                  >
                    Open
                  </button>

                  <button
                    type="button"
                    onClick={() => deleteProject(project.id)}
                  >
                    Delete
                  </button>

                </div>
              </div>
            ))
          )}

        </div>

      </div>

      {/* POSTER EDITOR */}
      <div className="poster-editor-layout">

        <div className="poster-editor-controls">

          <h3>Poster details</h3>

          <div className="poster-input-group">
            <label>Customer Image or Logo</label>

            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
            />

            {posterImage && (
              <>
                <button
                  type="button"
                  className="reset-poster-button"
                  onClick={() => setPosterImage(null)}
                >
                  Remove Uploaded Image
                </button>

                <div className="poster-input-group">
                  <label>Image Size: {imageSize}%</label>

                  <input
                    type="range"
                    min="20"
                    max="100"
                    value={imageSize}
                    onChange={event =>
                      setImageSize(Number(event.target.value))
                    }
                  />
                </div>

                <div className="poster-input-group">
                  <label>Image Position</label>

                  <select
                    value={imagePosition}
                    onChange={event =>
                      setImagePosition(event.target.value)
                    }
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            className="save-poster-button"
            onClick={saveDesign}
          >
            Save Project
          </button>

          <button
            type="button"
            className="reset-poster-button"
            onClick={resetDesign}
          >
            Reset Current Poster
          </button>

          <button
            type="button"
            className="download-poster-button"
            onClick={downloadPoster}
          >
            Download Poster
          </button>

          <div className="poster-input-group">
            <label>Title Colour</label>

            <input
              type="color"
              value={titleColor}
              onChange={event =>
                setTitleColor(event.target.value)
              }
            />
          </div>

          <div className="poster-input-group">
            <label>Title Size: {titleSize}px</label>

            <input
              type="range"
              min="20"
              max="60"
              value={titleSize}
              onChange={event =>
                setTitleSize(Number(event.target.value))
              }
            />
          </div>

          <div className="poster-input-group">
            <label>Poster Background Colour</label>

            <input
              type="color"
              value={backgroundColor}
              onChange={event =>
                setBackgroundColor(event.target.value)
              }
            />
          </div>

          {Object.entries(poster).map(([field, value]) => (
            <div className="poster-input-group" key={field}>
              <label>
                {field.replace(/([A-Z])/g, ' $1')}
              </label>

              <input
                type="text"
                value={value}
                onChange={event =>
                  updatePoster(field, event.target.value)
                }
              />
            </div>
          ))}

        </div>

        {/* LIVE POSTER PREVIEW */}
        <div className="poster-editor-preview">

          <div
            className="kids-festival-editable"
            ref={posterRef}
            style={{
              backgroundColor
            }}
          >
            <span>STHABLYM PRESENTS</span>

            {posterImage && (
              <img
                src={posterImage}
                alt="Customer uploaded image"
                className="customer-poster-image"
                style={{
                  width: `${imageSize}%`,
                  marginLeft:
                    imagePosition === 'left' ? '0' : 'auto',
                  marginRight:
                    imagePosition === 'right' ? '0' : 'auto'
                }}
              />
            )}

            <h2
              style={{
                color: titleColor,
                fontSize: `${titleSize}px`
              }}
            >
              {poster.title}
            </h2>

            <p>{poster.tagline}</p>

            <strong>{poster.activities}</strong>

            <div className="editable-event-details">

              <div>
                <small>DATE</small>
                {poster.date}
              </div>

              <div>
                <small>TIME</small>
                {poster.time}
              </div>

            </div>

            <p>{poster.venue}</p>

          </div>

        </div>

      </div>

    </section>
  )
}

export default PosterEditor
