
import { useState, useRef } from 'react'
import html2canvas from 'html2canvas'
import { posterTemplates, getPosterTemplate } from './posterTemplates'
import './PosterEditor.css'

const STORAGE_KEY = 'sthablym-poster-projects'
const OLD_STORAGE_KEY = 'sthablym-poster-design'
const MAX_IMAGES = 8

const defaultTemplate = getPosterTemplate('events')

const createDefaultPoster = (template) => {
  return Object.fromEntries(
    template.fields.map(field => [
      field.name,
      field.defaultValue
    ])
  )
}

const defaultPoster = createDefaultPoster(defaultTemplate)

const defaultDesign = {
  templateId: 'events',
  poster: defaultPoster,
  posterImage: null,
  posterImages: [],
  selectedPosterImages: [],
  imageSize: 80,
  imagePosition: 'center',
  titleColor: defaultTemplate.titleColor,
  titleSize: 36,
  backgroundColor: defaultTemplate.backgroundColor,
  backgroundImage: null,
  backgroundFit: 'cover',
  backgroundOverlay: 0,
  backgroundPositionX: 50,
  backgroundPositionY: 50,
  backgroundZoom: 100,
  splitImageSide: 'left'
}

// Compress uploaded images before storing them.
const compressImage = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = () => {
      const image = new Image()

      image.onload = () => {
        const maxDimension = 1400

        const scale = Math.min(
          1,
          maxDimension / Math.max(image.width, image.height)
        )

        const canvas = document.createElement('canvas')

        canvas.width = Math.round(image.width * scale)
        canvas.height = Math.round(image.height * scale)

        const context = canvas.getContext('2d')

        if (!context) {
          reject(new Error('Could not process image.'))
          return
        }

        context.drawImage(
          image,
          0,
          0,
          canvas.width,
          canvas.height
        )

        resolve(canvas.toDataURL('image/webp', 0.82))
      }

      image.onerror = () => {
        reject(new Error('Could not read this image.'))
      }

      image.src = reader.result
    }

    reader.onerror = () => {
      reject(new Error('Could not upload this image.'))
    }

    reader.readAsDataURL(file)
  })
}

// Load saved customer projects.
const loadWorkspace = () => {
  try {
    const savedProjects = localStorage.getItem(STORAGE_KEY)

    if (savedProjects !== null) {
      const parsedProjects = JSON.parse(savedProjects)

      return Array.isArray(parsedProjects)
        ? parsedProjects
        : []
    }

    const oldDraft = localStorage.getItem(OLD_STORAGE_KEY)

    if (oldDraft) {
      const migratedProject = {
        id: 'legacy-kids-festival',
        name: 'My Kids Festival Poster',
        ...defaultDesign,
        poster: JSON.parse(oldDraft),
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
  const imageInputRef = useRef(null)
  const backgroundInputRef = useRef(null)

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

  const [templateId, setTemplateId] = useState(
    activeProject?.templateId || 'events'
  )

  const activeTemplate = getPosterTemplate(templateId)

  const [poster, setPoster] = useState(
    activeProject?.poster || defaultPoster
  )

  const [posterImages, setPosterImages] = useState(
    activeProject?.posterImages ||
    (activeProject?.posterImage
      ? [activeProject.posterImage]
      : [])
  )

  const [selectedPosterImages, setSelectedPosterImages] = useState(
    activeProject?.selectedPosterImages ||
    (activeProject?.posterImage
      ? [activeProject.posterImage]
      : [])
  )

  const [imageSize, setImageSize] = useState(
    activeProject?.imageSize ?? 80
  )

  const [imagePosition, setImagePosition] = useState(
    activeProject?.imagePosition || 'center'
  )

  const [titleColor, setTitleColor] = useState(
    activeProject?.titleColor || defaultTemplate.titleColor
  )

  const [titleSize, setTitleSize] = useState(
    activeProject?.titleSize ?? 36
  )

  const [backgroundColor, setBackgroundColor] = useState(
    activeProject?.backgroundColor || defaultTemplate.backgroundColor
  )

  // Background design settings.
  const [backgroundImage, setBackgroundImage] = useState(
    activeProject?.backgroundImage || null
  )

  const [backgroundFit, setBackgroundFit] = useState(
    activeProject?.backgroundFit || 'cover'
  )

  const [backgroundOverlay, setBackgroundOverlay] = useState(
    activeProject?.backgroundOverlay ?? 0
  )

  const [backgroundPositionX, setBackgroundPositionX] = useState(
    activeProject?.backgroundPositionX ?? 50
  )

  const [backgroundPositionY, setBackgroundPositionY] = useState(
    activeProject?.backgroundPositionY ?? 50
  )

  const [backgroundZoom, setBackgroundZoom] = useState(
    activeProject?.backgroundZoom ?? 100
  )

  // Optional split layout settings.
  const [splitImageSide, setSplitImageSide] = useState(
    activeProject?.splitImageSide || 'left'
  )

  // Save projects to browser storage.
  const persistProjects = (updatedProjects) => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(updatedProjects)
    )

    setProjects(updatedProjects)
  }

  // Update poster text.
  const updatePoster = (field, value) => {
    setPoster(previous => ({
      ...previous,
      [field]: value
    }))
  }

  // Change poster template.
  const handleTemplateChange = (nextTemplateId) => {
    const nextTemplate = getPosterTemplate(nextTemplateId)

    setTemplateId(nextTemplate.id)
    setPoster(createDefaultPoster(nextTemplate))
    setTitleColor(nextTemplate.titleColor)
    setBackgroundColor(nextTemplate.backgroundColor)
  }

  // Upload multiple customer images.
  const handleImageUpload = async (event) => {
    const selectedFiles = Array.from(event.target.files || [])

    if (selectedFiles.length === 0) return

    const availableSlots = MAX_IMAGES - posterImages.length

    if (availableSlots <= 0) {
      alert('You can upload a maximum of 8 images per project.')
      event.target.value = ''
      return
    }

    const imageFiles = selectedFiles.filter(file =>
      file.type.startsWith('image/')
    )

    if (imageFiles.length !== selectedFiles.length) {
      alert('Some files were skipped because they are not images.')
    }

    const filesToUpload = imageFiles.slice(0, availableSlots)

    if (imageFiles.length > availableSlots) {
      alert(
        `You can only add ${availableSlots} more image(s). The maximum is 8.`
      )
    }

    if (filesToUpload.length === 0) {
      event.target.value = ''
      return
    }

    try {
      const uploadedImages = await Promise.all(
        filesToUpload.map(async file => {
          try {
            return await compressImage(file)
          } catch (error) {
            console.error('Image processing failed:', error)
            return null
          }
        })
      )

      const successfulImages = uploadedImages.filter(Boolean)

      if (successfulImages.length === 0) {
        alert('Unable to upload the selected images. Please try again.')
        return
      }

      setPosterImages(previous => [
        ...previous,
        ...successfulImages
      ])

      setSelectedPosterImages(previous => [
        ...previous,
        ...successfulImages
      ])
    } catch (error) {
      console.error('Image upload failed:', error)
      alert('Something went wrong while uploading images.')
    } finally {
      event.target.value = ''
    }
  }

  // Upload a separate poster background.
  const handleBackgroundUpload = async (event) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Please select a valid background image.')
      event.target.value = ''
      return
    }

    try {
      const uploadedBackground = await compressImage(file)
      setBackgroundImage(uploadedBackground)
    } catch (error) {
      console.error('Background upload failed:', error)
      alert('Unable to upload background. Please try again.')
    } finally {
      event.target.value = ''
    }
  }

  // Reset background settings.
  const resetBackground = () => {
    setBackgroundPositionX(50)
    setBackgroundPositionY(50)
    setBackgroundZoom(100)
    setBackgroundFit('cover')
    setBackgroundOverlay(0)
  }

  // Remove background image.
  const removeBackgroundImage = () => {
    setBackgroundImage(null)
    resetBackground()

    if (backgroundInputRef.current) {
      backgroundInputRef.current.value = ''
    }
  }

  // Toggle an uploaded image on the poster.
  const togglePosterImage = (image) => {
    setSelectedPosterImages(previous => {
      if (previous.includes(image)) {
        return previous.filter(item => item !== image)
      }

      return [...previous, image]
    })
  }

  // Reorder selected images.
  const movePosterImage = (image, direction) => {
    setSelectedPosterImages(previous => {
      const currentIndex = previous.indexOf(image)
      const newIndex = currentIndex + direction

      if (
        currentIndex === -1 ||
        newIndex < 0 ||
        newIndex >= previous.length
      ) {
        return previous
      }

      const updated = [...previous]

      ;[updated[currentIndex], updated[newIndex]] = [
        updated[newIndex],
        updated[currentIndex]
      ]

      return updated
    })
  }

  // Remove an uploaded image completely.
  const removePosterImage = (imageToRemove) => {
    setPosterImages(previous =>
      previous.filter(image => image !== imageToRemove)
    )

    setSelectedPosterImages(previous =>
      previous.filter(image => image !== imageToRemove)
    )
  }

  // Clear current design settings.
  const clearCurrentDesign = () => {
    setTemplateId('events')
    setPoster(createDefaultPoster(defaultTemplate))
    setPosterImages([])
    setSelectedPosterImages([])
    setImageSize(80)
    setImagePosition('center')
    setTitleColor(defaultTemplate.titleColor)
    setTitleSize(36)
    setBackgroundColor(defaultTemplate.backgroundColor)
    setBackgroundImage(null)
    setSplitImageSide('left')
    resetBackground()

    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }

    if (backgroundInputRef.current) {
      backgroundInputRef.current.value = ''
    }
  }

  // Start a new customer project.
  const createNewProject = () => {
    setActiveProjectId(null)
    setProjectName('')
    clearCurrentDesign()

    alert('New poster project created. Give it a name and save it.')
  }

  // Save the current poster project.
  const saveDesign = () => {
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
      templateId,
      poster,
      posterImage: selectedPosterImages[0] || null,
      posterImages,
      selectedPosterImages,
      imageSize,
      imagePosition,
      titleColor,
      titleSize,
      backgroundColor,
      backgroundImage,
      backgroundFit,
      backgroundOverlay,
      backgroundPositionX,
      backgroundPositionY,
      backgroundZoom,
      splitImageSide,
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

      alert(`Project "${name}" saved successfully!`)
    } catch (error) {
      console.error('Project saving failed:', error)

      alert(
        'Unable to save project. Your browser storage may be full. Try removing some images.'
      )
    }
  }

  // Open an existing saved project.
  const openProject = (project) => {
    const savedImages = project.posterImages ||
      (project.posterImage ? [project.posterImage] : [])

    const savedSelection = Array.isArray(project.selectedPosterImages)
      ? project.selectedPosterImages
      : (project.posterImage ? [project.posterImage] : [])

    const savedTemplate = getPosterTemplate(
      project.templateId || 'events'
    )

    setActiveProjectId(project.id)
    setProjectName(project.name)
    setTemplateId(savedTemplate.id)
    setPoster(project.poster || createDefaultPoster(savedTemplate))
    setPosterImages(savedImages)
    setSelectedPosterImages(savedSelection)
    setImageSize(project.imageSize ?? 80)
    setImagePosition(project.imagePosition || 'center')
    setTitleColor(project.titleColor || savedTemplate.titleColor)
    setTitleSize(project.titleSize ?? 36)

    setBackgroundColor(
      project.backgroundColor || savedTemplate.backgroundColor
    )

    setBackgroundImage(project.backgroundImage || null)
    setBackgroundFit(project.backgroundFit || 'cover')
    setBackgroundOverlay(project.backgroundOverlay ?? 0)
    setBackgroundPositionX(project.backgroundPositionX ?? 50)
    setBackgroundPositionY(project.backgroundPositionY ?? 50)
    setBackgroundZoom(project.backgroundZoom ?? 100)
    setSplitImageSide(project.splitImageSide || 'left')

    if (imageInputRef.current) {
      imageInputRef.current.value = ''
    }

    if (backgroundInputRef.current) {
      backgroundInputRef.current.value = ''
    }
  }

  // Delete a saved customer project.
  const deleteProject = (projectId) => {
    const project = projects.find(
      item => item.id === projectId
    )

    if (!project) return

    const confirmed = window.confirm(
      `Delete "${project.name}"? This cannot be undone.`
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
        clearCurrentDesign()
      }
    } catch (error) {
      console.error('Project deletion failed:', error)
      alert('Unable to delete project.')
    }
  }

  // Reset current poster.
  const resetDesign = () => {
    const confirmed = window.confirm(
      'Reset the current poster? Save it first if you want to keep your changes.'
    )

    if (!confirmed) return

    clearCurrentDesign()

    alert('Current poster has been reset.')
  }

// Download the current poster as a high-resolution PNG.

const downloadPoster = async () => {
  const posterElement = posterRef.current
  if (!posterElement) return

  try {
    await document.fonts.ready

    // Wait for all poster images to finish loading.
    const images = Array.from(posterElement.querySelectorAll('img'))

    await Promise.all(
      images.map(image => {
        if (image.complete) return Promise.resolve()

        return new Promise(resolve => {
          image.onload = resolve
          image.onerror = resolve
        })
      })
    )

    // Preserve the poster's actual proportions.
    const posterWidth = posterElement.offsetWidth
    const posterHeight = posterElement.offsetHeight

    // Export at a consistent 1080px width.
    const exportScale = 1080 / posterWidth

    const canvas = await html2canvas(posterElement, {
      scale: exportScale,
      width: posterWidth,
      height: posterHeight,
      backgroundColor: null,
      useCORS: true,
      allowTaint: false,
      logging: false,
      scrollX: 0,
      scrollY: 0,
      imageTimeout: 15000
    })

    const image = canvas.toDataURL('image/png')
    const link = document.createElement('a')

    link.href = image
    link.download = (
      (projectName.trim() || 'sthablym-poster')
        .replace(/[^a-z0-9]/gi, '-')
        .toLowerCase() + '.png'
    )

    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)

  } catch (error) {
    console.error('Poster download failed:', error)
    alert('Unable to download poster. Please try again.')
  }
}

  
  // Poster date and time fields.
  const dateField = activeTemplate.fields.find(
    field => field.name === 'date'
  )

  const timeField = activeTemplate.fields.find(
    field => field.name === 'time'
  )

  // Background styling for the live poster.
  const posterBackgroundStyle = {
    backgroundColor
  }

  const backgroundImageLayerStyle = {
    objectFit: backgroundFit,
    objectPosition: `${backgroundPositionX}% ${backgroundPositionY}%`,
    transform: `scale(${backgroundZoom / 100})`
  }

  // Main image used by the optional split layout.
  const splitMainImage = backgroundImage || selectedPosterImages[0] || null


  const splitExtraImages = backgroundImage
    ? selectedPosterImages
    : selectedPosterImages.slice(1)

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
            <p>Your saved poster designs are stored separately.</p>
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
            onChange={event => setProjectName(event.target.value)}
            placeholder="e.g. Spring Music Festival"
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
                  activeProjectId === project.id ? 'active' : ''
                }`}
                key={project.id}
              >
                <div>
                  <strong>{project.name}</strong>

                  <small>
                    Last saved: {project.updatedAt
                      ? new Date(project.updatedAt).toLocaleString()
                      : 'Not available'}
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

          {/* TEMPLATE SELECTOR */}
          <div className="poster-input-group">
            <label htmlFor="poster-template">
              Choose Poster Template
            </label>

            <select
              id="poster-template"
              value={templateId}
              onChange={event =>
                handleTemplateChange(event.target.value)
              }
            >
              {posterTemplates.map(template => (
                <option
                  key={template.id}
                  value={template.id}
                >
                  {template.name}
                </option>
              ))}
            </select>

            <small>{activeTemplate.description}</small>
          </div>

          {/* OPTIONAL SPLIT LAYOUT SETTINGS */}
          {templateId === 'split' && (
            <div className="poster-input-group">
              <label htmlFor="split-image-side">
                Image Panel Position
              </label>

              <select
                id="split-image-side"
                value={splitImageSide}
                onChange={event => setSplitImageSide(event.target.value)}
              >
                <option value="left">Image on the Left</option>
                <option value="right">Image on the Right</option>
              </select>

              <small>
                Choose which side of the poster displays your main image.
              </small>
            </div>
          )}

          {/* TEMPLATE TEXT FIELDS */}
          {activeTemplate.fields.map(field => (
            <div className="poster-input-group" key={field.name}>
              <label htmlFor={`poster-${field.name}`}>
                {field.label}
              </label>

              <input
                id={`poster-${field.name}`}
                type="text"
                value={poster[field.name] ?? field.defaultValue}
                onChange={event =>
                  updatePoster(field.name, event.target.value)
                }
              />
            </div>
          ))}

          {/* BACKGROUND DESIGN */}
          <div className="poster-background-controls">

            <h3>Background Design</h3>

            <p>
              Upload a picture, floral design, event artwork or custom background.
            </p>

            <div className="poster-input-group">
              <label htmlFor="poster-background-upload">
                Upload Background Image
              </label>

              <input
                ref={backgroundInputRef}
                id="poster-background-upload"
                type="file"
                accept="image/*"
                onChange={handleBackgroundUpload}
              />

              <small>
                Your background will appear behind the text and other poster content.
              </small>
            </div>

            {backgroundImage && (
              <div className="poster-background-thumbnail">
                <img
                  src={backgroundImage}
                  alt="Uploaded poster background"
                />

                <button
                  type="button"
                  className="poster-background-reset"
                  onClick={resetBackground}
                >
                  Reset Background
                </button>

                <button
                  type="button"
                  onClick={removeBackgroundImage}
                >
                  Remove Background
                </button>
              </div>
            )}

            <div className="poster-input-group">
              <label htmlFor="poster-background-fit">
                Background Image Fit
              </label>

              <select
                id="poster-background-fit"
                value={backgroundFit}
                onChange={event =>
                  setBackgroundFit(event.target.value)
                }
                disabled={!backgroundImage}
              >
                <option value="cover">Cover - Fill the poster</option>
                <option value="contain">Contain - Show full image</option>
              </select>
            </div>

            <div className="poster-input-group">
              <label htmlFor="poster-background-position-x">
                Background Horizontal Position: {backgroundPositionX}%
              </label>

              <input
                id="poster-background-position-x"
                type="range"
                min="0"
                max="100"
                step="5"
                value={backgroundPositionX}
                onChange={event =>
                  setBackgroundPositionX(Number(event.target.value))
                }
                disabled={!backgroundImage}
              />

              <small>Move the background left or right.</small>
            </div>

            <div className="poster-input-group">
              <label htmlFor="poster-background-position-y">
                Background Vertical Position: {backgroundPositionY}%
              </label>

              <input
                id="poster-background-position-y"
                type="range"
                min="0"
                max="100"
                step="5"
                value={backgroundPositionY}
                onChange={event =>
                  setBackgroundPositionY(Number(event.target.value))
                }
                disabled={!backgroundImage}
              />

              <small>Move the background up or down.</small>
            </div>

            <div className="poster-input-group">
              <label htmlFor="poster-background-zoom">
                Background Zoom: {backgroundZoom}%
              </label>

              <input
                id="poster-background-zoom"
                type="range"
                min="100"
                max="200"
                step="5"
                value={backgroundZoom}
                onChange={event =>
                  setBackgroundZoom(Number(event.target.value))
                }
                disabled={!backgroundImage}
              />

              <small>Zoom in to focus on a part of your background.</small>
            </div>

            <div className="poster-input-group">
              <label htmlFor="poster-background-overlay">
                Background Darkness: {backgroundOverlay}%
              </label>

              <input
                id="poster-background-overlay"
                type="range"
                min="0"
                max="80"
                step="5"
                value={backgroundOverlay}
                onChange={event =>
                  setBackgroundOverlay(Number(event.target.value))
                }
                disabled={!backgroundImage}
              />

              <small>
                Increase the darkness to make text easier to read.
              </small>
            </div>

          </div>

          {/* CUSTOMER IMAGE GALLERY */}
          <div className="poster-input-group">

            <label>Customer Images or Logos</label>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
            />

            <small>
              Upload up to 8 images. New images are automatically added to your poster.
            </small>

            {posterImages.length > 0 && (
              <div className="poster-image-gallery">

                {posterImages.map((image, index) => {
                  const isSelected = selectedPosterImages.includes(image)
                  const selectedIndex = selectedPosterImages.indexOf(image)

                  return (
                    <div
                      className={`poster-gallery-item ${
                        isSelected ? 'selected' : ''
                      }`}
                      key={`${index}-${image.slice(-30)}`}
                    >

                      <button
                        type="button"
                        className="poster-gallery-select"
                        onClick={() => togglePosterImage(image)}
                        aria-pressed={isSelected}
                      >
                        <img
                          src={image}
                          alt={`Customer upload ${index + 1}`}
                        />

                        <span>
                          {isSelected
                            ? `✓ On poster · ${selectedIndex + 1}`
                            : '+ Add to poster'}
                        </span>
                      </button>

                      {isSelected && (
                        <div className="poster-gallery-order">
                          <button
                            type="button"
                            onClick={() => movePosterImage(image, -1)}
                            disabled={selectedIndex === 0}
                            aria-label="Move image left"
                          >
                            ←
                          </button>

                          <button
                            type="button"
                            onClick={() => movePosterImage(image, 1)}
                            disabled={
                              selectedIndex === selectedPosterImages.length - 1
                            }
                            aria-label="Move image right"
                          >
                            →
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        className="poster-gallery-remove"
                        onClick={() => removePosterImage(image)}
                        aria-label={`Remove image ${index + 1}`}
                      >
                        Remove
                      </button>

                    </div>
                  )
                })}

              </div>
            )}

            <small>
              {posterImages.length} of {MAX_IMAGES} images uploaded · {selectedPosterImages.length} selected for poster
            </small>

            {selectedPosterImages.length > 0 && (
              <>
                <div className="poster-input-group">
                  <label>Image Gallery Size: {imageSize}%</label>

                  <input
                    type="range"
                    min="30"
                    max="100"
                    value={imageSize}
                    onChange={event =>
                      setImageSize(Number(event.target.value))
                    }
                  />
                </div>

                <div className="poster-input-group">
                  <label>Image Gallery Position</label>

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

          {/* DESIGN CUSTOMISATION */}
          <h3>Text and Colour Customisation</h3>

          <div className="poster-input-group">
            <label>Title Colour</label>

            <input
              type="color"
              value={titleColor}
              onChange={event => setTitleColor(event.target.value)}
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

          {/* PROJECT ACTIONS */}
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

        </div>

        {/* LIVE POSTER PREVIEW */}
        <div className="poster-editor-preview">

          <div
            className={`kids-festival-editable poster-template-${activeTemplate.layout}`}
            ref={posterRef}
            style={posterBackgroundStyle}
          >

            {templateId === 'split' ? (

              /* OPTIONAL SPLIT POSTER */
              <div className={`poster-split-layout image-${splitImageSide}`}>

                {/* IMAGE PANEL */}
                <div className="poster-split-image-panel">

                  {splitMainImage ? (
                    <img
                      className="poster-split-main-image"
                      src={splitMainImage}
                      alt="Main poster design"
                      style={{
                        objectFit: backgroundImage ? backgroundFit : 'cover',
                        objectPosition: `${backgroundPositionX}% ${backgroundPositionY}%`,
                        transform: `scale(${backgroundZoom / 100})`
                      }}
                    />
                  ) : (
                    <div className="poster-split-image-placeholder">
                      <span>YOUR IMAGE</span>
                      <small>
                        Upload a background image or customer image
                      </small>
                    </div>
                  )}

                  {splitMainImage && (
                    <div
                      className="poster-split-image-overlay"
                      style={{
                        opacity: backgroundOverlay / 100
                      }}
                    />
                  )}

                  <span className="poster-split-brand">
                    STHABLYM PRESENTS
                  </span>

                </div>

                {/* INFORMATION PANEL */}
                <div className="poster-split-info-panel">

                  <h2
                    style={{
                      color: titleColor,
                      fontSize: `${titleSize}px`
                    }}
                  >
                    {poster.title}
                  </h2>

                  <p className="poster-split-tagline">
                    {poster.tagline}
                  </p>

                  <strong className="poster-split-activities">
                    {poster.activities}
                  </strong>

                  <div className="poster-split-details">

                    <div>
                      <small>{dateField?.label || 'DETAILS'}</small>
                      <span>{poster.date}</span>
                    </div>

                    <div>
                      <small>{timeField?.label || 'INFORMATION'}</small>
                      <span>{poster.time}</span>
                    </div>

                  </div>

                  <p className="poster-split-contact">
                    {poster.venue}
                  </p>

                  {/* ADDITIONAL SELECTED IMAGES */}
                  {splitExtraImages.length > 0 && (
                    <div className="poster-split-extra-images">
                      {splitExtraImages.map((image, index) => (
                        <img
                          key={`${index}-${image.slice(-30)}`}
                          src={image}
                          alt={`Additional customer design ${index + 1}`}
                        />
                      ))}
                    </div>
                  )}

                </div>

              </div>

            ) : (

              /* EXISTING POSTER LAYOUTS */
              <>
                <span>STHABLYM PRESENTS</span>

                {backgroundImage && (
                  <>
                    <img
                      className="poster-background-image-layer"
                      src={backgroundImage}
                      alt=""
                      aria-hidden="true"
                      style={backgroundImageLayerStyle}
                    />

                    <div
                      className="poster-background-overlay-layer"
                      style={{
                        opacity: backgroundOverlay / 100
                      }}
                    />
                  </>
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

                {/* SELECTED IMAGE GALLERY */}
                {selectedPosterImages.length > 0 && (
                  <div
                    className={`poster-preview-images ${
                      selectedPosterImages.length === 1 ? 'single' : ''
                    }`}
                    style={{
                      width: `${imageSize}%`,
                      marginLeft:
                        imagePosition === 'left' ? '0' : 'auto',
                      marginRight:
                        imagePosition === 'right' ? '0' : 'auto'
                    }}
                  >
                    {selectedPosterImages.map((image, index) => (
                      <img
                        key={`${index}-${image.slice(-30)}`}
                        src={image}
                        alt={`Customer design ${index + 1}`}
                      />
                    ))}
                  </div>
                )}

                <strong>{poster.activities}</strong>

                <div className="editable-event-details">

                  <div>
                    <small>{dateField?.label || 'DETAILS'}</small>
                    {poster.date}
                  </div>

                  <div>
                    <small>{timeField?.label || 'INFORMATION'}</small>
                    {poster.time}
                  </div>

                </div>

                <p>{poster.venue}</p>
              </>

            )}

          </div>

        </div>

      </div>

    </section>
  )
}

export default PosterEditor
