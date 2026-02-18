import { useState, useEffect } from 'react';
import axios from '../utils/axios';
import { API_ENDPOINTS } from '../config/api';
import DashboardLayout from '../components/DashboardLayout';

export default function PartnersPage() {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    websiteUrl: '',
    logo: null,
  });

  useEffect(() => {
    fetchPartners();
  }, []);

  const fetchPartners = async () => {
    try {
      const response = await axios.get(API_ENDPOINTS.PARTNERS);
      console.log('Partners response:', response.data);
      const partnersData = response.data.data || response.data || [];
      setPartners(Array.isArray(partnersData) ? partnersData : []);
    } catch (error) {
      console.error('Error fetching partners:', error);
      alert('Error loading partners: ' + (error.response?.data?.message || error.message));
      setPartners([]);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData(prev => ({ ...prev, logo: file }));
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    const submitData = new FormData();
    submitData.append('name', formData.name);
    submitData.append('websiteUrl', formData.websiteUrl);
    if (formData.logo) submitData.append('logo', formData.logo);

    try {
      await axios.post(API_ENDPOINTS.PARTNERS, submitData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      
      alert('Partner added successfully!');
      setShowForm(false);
      setFormData({ name: '', websiteUrl: '', logo: null });
      setImagePreview(null);
      fetchPartners();
    } catch (error) {
      alert('Error adding partner: ' + (error.response?.data?.message || error.message));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this partner?')) return;

    try {
      await axios.delete(API_ENDPOINTS.PARTNER_BY_ID(id));
      alert('Partner deleted successfully!');
      fetchPartners();
    } catch (error) {
      alert('Error deleting partner: ' + error.message);
    }
  };

  const toggleActive = async (id, currentStatus) => {
    try {
      await axios.put(API_ENDPOINTS.PARTNER_BY_ID(id), {
        isActive: !currentStatus,
      });
      fetchPartners();
    } catch (error) {
      alert('Error updating partner: ' + error.message);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div>Loading partners...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div style={styles.container}>
        <div style={styles.header}>
          <h1 style={styles.title}>Partner Management</h1>
          <button
            onClick={() => setShowForm(!showForm)}
            style={styles.addButton}
          >
            {showForm ? '✖ Cancel' : '➕ Add Partner'}
          </button>
        </div>

        {showForm && (
          <div style={styles.form}>
            <h2 style={styles.formTitle}>Add New Partner</h2>
            <form onSubmit={handleSubmit}>
              <div style={styles.formGrid}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Partner Name *</label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    style={styles.input}
                    placeholder="Company name"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Website URL (optional)</label>
                  <input
                    type="url"
                    name="websiteUrl"
                    value={formData.websiteUrl}
                    onChange={handleInputChange}
                    style={styles.input}
                    placeholder="https://example.com"
                  />
                </div>

                <div style={styles.formGroup}>
                  <label style={styles.label}>Logo * (Max 5MB)</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    required
                    style={styles.fileInput}
                  />
                  {imagePreview && (
                    <div style={styles.previewContainer}>
                      <img src={imagePreview} alt="Preview" style={styles.previewImage} />
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={uploading}
                style={{...styles.submitButton, opacity: uploading ? 0.6 : 1}}
              >
                {uploading ? '⏳ Adding...' : '✅ Add Partner'}
              </button>
            </form>
          </div>
        )}

        <div style={styles.partnersGrid}>
          {partners.length === 0 ? (
            <div style={styles.emptyState}>
              <p>No partners added yet.</p>
              <p>Click "Add Partner" to add your first partner.</p>
            </div>
          ) : (
            partners.map((partner) => (
              <div key={partner._id} style={styles.partnerCard}>
                <div style={styles.logoContainer}>
                  <img
                    src={partner.logo}
                    alt={partner.name}
                    style={styles.logo}
                  />
                </div>
                <h3 style={styles.partnerName}>{partner.name}</h3>
                {partner.websiteUrl && (
                  <a
                    href={partner.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={styles.website}
                  >
                    🌐 Visit Website
                  </a>
                )}
                <div style={styles.partnerMeta}>
                  <span style={styles.status}>
                    {partner.isActive ? '🟢 Active' : '🔴 Inactive'}
                  </span>
                </div>
                <div style={styles.actions}>
                  <button
                    onClick={() => toggleActive(partner._id, partner.isActive)}
                    style={styles.toggleButton}
                  >
                    {partner.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                  <button
                    onClick={() => handleDelete(partner._id)}
                    style={styles.deleteButton}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

const styles = {
  container: {
    maxWidth: '1400px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: '#333',
    margin: 0,
  },
  addButton: {
    padding: '12px 24px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  form: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    padding: '32px',
    borderRadius: '16px',
    marginBottom: '32px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
  formTitle: {
    fontSize: '24px',
    fontWeight: 'bold',
    marginBottom: '24px',
    color: 'white',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px',
    marginBottom: '24px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  label: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
  },
  input: {
    padding: '14px',
    fontSize: '14px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '10px',
    outline: 'none',
    background: 'rgba(255, 255, 255, 0.08)',
    color: 'white',
    transition: 'border-color 0.2s, background 0.2s',
  },
  fileInput: {
    padding: '12px',
    fontSize: '14px',
    border: '1px solid rgba(255, 255, 255, 0.2)',
    borderRadius: '10px',
    background: 'rgba(255, 255, 255, 0.08)',
    color: 'white',
  },
  previewContainer: {
    marginTop: '12px',
    padding: '16px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '10px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  },
  previewImage: {
    maxWidth: '200px',
    maxHeight: '150px',
    objectFit: 'contain',
    borderRadius: '4px',
  },
  submitButton: {
    padding: '16px 40px',
    background: 'linear-gradient(135deg, #872c7a, #b83db8)',
    color: 'white',
    border: 'none',
    borderRadius: '12px',
    fontSize: '16px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 4px 12px rgba(135, 44, 122, 0.3)',
  },
  partnersGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '28px',
    padding: '8px',
  },
  partnerCard: {
    background: 'rgba(255, 255, 255, 0.05)',
    backdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '16px',
    padding: '28px',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
    textAlign: 'center',
    transition: 'transform 0.2s, box-shadow 0.2s',
  },
  logoContainer: {
    width: '100%',
    height: '140px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '20px',
    background: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '12px',
  },
  logo: {
    maxWidth: '100%',
    maxHeight: '100%',
    objectFit: 'contain',
  },
  partnerName: {
    fontSize: '19px',
    fontWeight: 'bold',
    color: 'white',
    margin: '0 0 10px 0',
  },
  website: {
    fontSize: '14px',
    color: '#b83db8',
    textDecoration: 'none',
    display: 'inline-block',
    marginBottom: '14px',
    transition: 'color 0.2s',
  },
  partnerMeta: {
    marginBottom: '18px',
  },
  status: {
    fontSize: '14px',
    color: 'rgba(255, 255, 255, 0.7)',
    fontWeight: '500',
  },
  actions: {
    display: 'flex',
    gap: '12px',
  },
  toggleButton: {
    flex: 1,
    padding: '12px',
    background: 'rgba(76, 175, 80, 0.8)',
    color: 'white',
    border: '1px solid rgba(76, 175, 80, 0.5)',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  deleteButton: {
    flex: 1,
    padding: '12px',
    background: 'rgba(244, 67, 54, 0.8)',
    color: 'white',
    border: '1px solid rgba(244, 67, 54, 0.5)',
    borderRadius: '8px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  emptyState: {
    gridColumn: '1 / -1',
    textAlign: 'center',
    padding: '80px 20px',
    color: 'rgba(255, 255, 255, 0.5)',
    fontSize: '16px',
  },
};
