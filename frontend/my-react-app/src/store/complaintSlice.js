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
};

// Async Thunk: Process Text or Correction Prompt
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

// Async Thunk: Process Uploaded Document (PDF/Text)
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

// Async Thunk: Commit to QMS Ledger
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
      const data = await response.json().catch(() => null);
      return data || { message: 'Complaint successfully committed to QMS Ledger!' };
    } catch (err) {
      return rejectWithValue(err.message || 'Failed to commit record to database');
    }
  }
);

const complaintSlice = createSlice({
  name: 'complaint',
  initialState: {
    formData: initialFormData,
    messages: [
      {
        id: 1,
        sender: 'ai',
        type: 'initial',
        text: 'Ready to process new complaints. You can paste the raw email from the customer, or upload a PDF of the complaint report. I will extract the data and run the initial risk assessment.',
      },
    ],
    isProcessing: false,
    error: null,
  },
  reducers: {
    resetComplaintState: (state) => {
      state.formData = initialFormData;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Chat Prompt Handling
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

      // Document Upload Handling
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

      // Commit Handling
      .addCase(commitComplaint.pending, (state) => {
        state.isProcessing = true;
        state.error = null;
      })
      .addCase(commitComplaint.fulfilled, (state, action) => {
        state.isProcessing = false;
        state.messages.push({
          id: Date.now(),
          sender: 'ai',
          text: action.payload?.message || 'Complaint successfully recorded in the QMS Ledger.',
        });
      })
      .addCase(commitComplaint.rejected, (state, action) => {
        state.isProcessing = false;
        state.error = action.payload;
      });
  },
});

export const { resetComplaintState } = complaintSlice.actions;
export default complaintSlice.reducer;