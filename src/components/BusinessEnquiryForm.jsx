
import { useState } from 'react'
import './BusinessEnquiryForm.css'

function BusinessEnquiryForm() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [enquiryReference, setEnquiryReference] = useState('')
  const [files, setFiles] = useState([])
  const [uploadError, setUploadError] = useState('')

  const handleFileChange = (event) => {
    const newFiles = Array.from(event.target.files || [])
    const combinedFiles = [...files, ...newFiles]

    const totalSize = combinedFiles.reduce(
      (total, file) => total + file.size,
      0
    )

    if (totalSize > 10 * 1024 * 1024) {
      setUploadError('All images together must be 10 MB or less.')
      event.target.value = ''
      return
    }

    setFiles(combinedFiles)
    setUploadError('')
    event.target.value = ''
  }

  const removeFile = (indexToRemove) => {
    setFiles(previous =>
      previous.filter((_, index) => index !== indexToRemove)
    )
    setUploadError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (uploadError) {
  setError('Please resolve the image upload issue before submitting.')
  return
}

    setLoading(true)
    setError('')
    setSubmitted(false)

    const form = event.currentTarget

    const formData = new FormData()

    formData.append('customer_name', form.customerName.value)
    formData.append('email', form.email.value)
    formData.append('phone', form.phone.value)
    formData.append('business_name', form.businessName.value)
    formData.append('service', form.service.value)
    formData.append('message', form.requirements.value)
    formData.append('budget', form.budget.value)

    files.forEach(file => {
      formData.append('references', file)
    })

    try {
      const response = await fetch('http://127.0.0.1:5000/api/enquiries', {
        method: 'POST',
        body: formData
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Could not submit your enquiry.')
      }

      setSubmitted(true)
      setEnquiryReference(`ENQ-${result.enquiry_id}`)
      setFiles([])
      setUploadError('')
      form.reset()

    } catch (error) {
      setError(error.message || 'Something went wrong. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <section id="contact" className="business-enquiry-section">

      <div className="business-enquiry-heading">
        <p className="section-label">LET'S WORK TOGETHER</p>

        <h2>
          Tell us about your
          <span> business idea.</span>
        </h2>

        <p>
          Looking for a website, branding or a digital solution?
          Tell us what you need and let's explore how we can help.
        </p>
      </div>

      <form className="business-enquiry-form" onSubmit={handleSubmit}>

        <div className="form-group">
          <label htmlFor="businessCustomerName">Your name *</label>
          <input
            id="businessCustomerName"
            name="customerName"
            type="text"
            placeholder="Enter your full name"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="businessEmail">Email address *</label>
            <input
              id="businessEmail"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="businessPhone">WhatsApp number *</label>
            <input
              id="businessPhone"
              name="phone"
              type="tel"
              placeholder="071 234 5678"
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="businessName">Business name</label>
          <input
            id="businessName"
            name="businessName"
            type="text"
            placeholder="Enter your business name"
          />
        </div>

        <div className="form-group">
          <label htmlFor="businessService">What service do you need? *</label>
          <select
            id="businessService"
            name="service"
            defaultValue=""
            required
          >
            <option value="" disabled>Select a service</option>
            <option>Business website</option>
            <option>Online store website</option>
            <option>Booking website</option>
            <option>Portfolio website</option>
            <option>Branding and logo design</option>
            <option>Digital business solution</option>
            <option>Other</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="businessRequirements">
            Tell us about your project *
          </label>
          <textarea
            id="businessRequirements"
            name="requirements"
            rows="6"
            placeholder="Describe your business, what you need and what you would like your website or solution to do..."
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="businessBudget">
            Estimated budget (optional)
          </label>
          <select
            id="businessBudget"
            name="budget"
            defaultValue=""
          >
            <option value="">Select your budget</option>
            <option>Below R1,000</option>
            <option>R1,000 – R3,000</option>
            <option>R3,000 – R5,000</option>
            <option>R5,000 – R10,000</option>
            <option>Above R10,000</option>
            <option>Not sure yet</option>
          </select>
        </div>

        {/* Customer image uploads */}
        <div className="form-group">
          <label htmlFor="businessReferences">
            Upload your images or business logo (optional)
          </label>

          <p>
            Share your logo, product photos or design examples
            to help us understand your project.
          </p>

          <input
            id="businessReferences"
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            onChange={handleFileChange}
          />

          <small>PNG, JPG and WebP formats. 10 MB total limit.</small>

          {uploadError && (
            <p className="form-notice" role="alert">
              {uploadError}
            </p>
          )}

          {files.length > 0 && (
            <div className="selected-files">
              <p>{files.length} image(s) selected:</p>

              {files.map((file, index) => (
                <div className="selected-file" key={`${file.name}-${index}`}>
                  <span>{file.name}</span>

                  <button
                    type="button"
                    onClick={() => removeFile(index)}
                    aria-label={`Remove ${file.name}`}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="business-submit" disabled={loading}>
          {loading ? 'Sending enquiry...' : 'Send project enquiry ↗'}
        </button>

        {submitted && (
          <p className="form-notice" role="status">
            Your enquiry has been received successfully!
            Your reference: {enquiryReference}
          </p>
        )}

        {error && (
          <p className="form-notice" role="alert">
            {error}
          </p>
        )}

        <p className="form-disclaimer">
          Submitting this form does not confirm an order or require payment.
        </p>

      </form>
    </section>
  )
}

export default BusinessEnquiryForm