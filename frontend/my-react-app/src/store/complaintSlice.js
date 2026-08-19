import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';

const API_BASE_URL = 'http://127.0.0.1:8000/api';

const initialFormData = {
  complaintSource: '',
  customerName: '',
  productName: '',
  productStrength: '',
  batchNumber: '',
  affectedQuantity: '',
  manufacturingDate: '',
  expiryDate: '',
  originatingSiteBlock: '',
  impactedMaterials: '',
  complaintCategory: '',
  complaintDescription: '',
  severity: '',
  suggestedNextAction: '',
  initialRiskAssessment: '',
  completenessScore: 0,
  missingFields: [],
  potentialRootCauses: [],
  capaRecommendations: [],
  executiveSummary: '',
  isRecurringBatch: false,
  duplicateAlert: '',
};

export const processChatPrompt = createAsyncThunk(
  'complaint/processChatPrompt',
  async ({ prompt, currentData }, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, current_state: currentData }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to process message');
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message || 'Error communicating with chat API');
    }
  }
);

export const processDocumentUpload = createAsyncThunk(
  'complaint/processDocumentUpload',
  async ({ file, currentData }, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('current_state', JSON.stringify(currentData));

      const response = await fetch(`${API_BASE_URL}/extract-doc`, {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to extract document');
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message || 'Error uploading document');
    }
  }
);

export const commitComplaint = createAsyncThunk(
  'complaint/commitComplaint',
  async (formData, { rejectWithValue }) => {
    try {
      const response = await fetch(`${API_BASE_URL}/commit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || 'Failed to commit complaint');
      }
      return await response.json();
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to commit record to database');
    }
  }
);

const complaintSlice = createSlice({
  name: 'complaint',
  initialState: {
    formData: initialFormData,
    downloadUrl: null,
    lastCommittedId: null,
    messages: [
      {
        id: 1,
        sender: 'ai',
        text: 'Ready to process complaints. Paste customer text or upload a PDF report.',
      },
    ],
    isProcessing: false,
    error: null,
  },
  reducers: {
    resetComplaintState: (state) => {
      state.formData = initialFormData;
      state.downloadUrl = null;
      state.lastCommittedId = null;
      state.error = null;
    },
    updateFormField: (state, action) => {
      const { field, value } = action.payload;
      state.formData[field] = value;
    },
  },
  extraReducers: (builder) => {
    builder
      // Chat Prompt
      .addCase(processChatPrompt.pending, (state, action) => {
        state.isProcessing = true;
        state.error = null;
        state.messages.push({
          id: Date.now(),
          sender: 'user',
          text: action.meta.arg.prompt,
        });
      })
      .addCase(processChatPrompt.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.formData = { ...state.formData, ...action.payload.updated_form };
        state.messages.push({
          id: Date.now() + 1,
          sender: 'ai',
          text: action.payload.reply_text,
        });
      })
      .addCase(processChatPrompt.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      })

      // Doc Upload
      .addCase(processDocumentUpload.pending, (state, action) => {
        state.isProcessing = true;
        state.error = null;
        state.messages.push({
          id: Date.now(),
          sender: 'user',
          file: { name: action.meta.arg.file.name },
        });
      })
      .addCase(processDocumentUpload.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.formData = { ...state.formData, ...action.payload.updated_form };
        state.messages.push({
          id: Date.now() + 1,
          sender: 'ai',
          text: action.payload.reply_text,
        });
      })
      .addCase(processDocumentUpload.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      })

      // Commit to Database
      .addCase(commitComplaint.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(commitComplaint.fulfilled, (state, action) => {
        state.isProcessing = false;
        // ── Explicitly set the download URL in Redux state ──
        const complaintId = action.payload?.complaint_id;
        state.lastCommittedId = complaintId;
        state.downloadUrl = action.payload?.download_url || `http://127.0.0.1:8000/api/export-pdf/${complaintId}`;

        state.messages.push({
          id: Date.now(),
          sender: 'ai',
          text: action.payload?.message || 'Complaint recorded successfully in QMS Ledger.',
          downloadUrl: state.downloadUrl,
        });
      })
      .addCase(commitComplaint.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      });
  },
});

export const { resetComplaintState, updateFormField } = complaintSlice.actions;
export default complaintSlice.reducer;