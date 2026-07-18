import React, { useEffect, useState } from "react";
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Checkbox,
  FormControlLabel,
  Avatar,
  IconButton,
  Divider,
  Paper,
  Stack,
  Switch,
} from "../../components/plain-ui";
import {
  ArrowLeft,
  Edit2,
  Trash2,
  Printer,
  Copy,
  Star,
  Save,
  Camera,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import {
  useForm,
  Controller,
  type Resolver,
  type SubmitHandler,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import toast from "react-hot-toast";
import type { Student } from "../../../electron/preload";

interface StudentDetailsPageProps {
  studentId: number | "new";
  onBack: () => void;
}

const studentSchema = z.object({
  name: z.string().min(1, "Name is required"),
  student_id: z.string().optional(),
  school: z.string().optional(),
  class: z.string().optional(),
  section: z.string().optional(),
  gender: z.string().optional(),
  age: z.coerce.number().min(0).max(100).optional(),
  blood_group: z.string().optional(),
  admission_year: z.coerce.number().optional(),
  father: z.string().optional(),
  mother: z.string().optional(),
  mobile: z.string().max(15, "Mobile too long").optional(),
  village: z.string().optional(),
  taluk: z.string().optional(),
  district: z.string().optional(),
  state: z.string().optional(),
  has_aadhaar: z.boolean(),
  has_birth_certificate: z.boolean(),
  has_fee_receipt: z.boolean(),
  has_profile_photo: z.boolean(),
  paid_amount: z.coerce.number().min(0),
  balance_amount: z.coerce.number().min(0),
  payment_status: z.string(),
  payment_date: z.string().optional(),
  remarks: z.string().optional(),
});

type StudentFormValues = z.infer<typeof studentSchema>;

export const StudentDetailsPage: React.FC<StudentDetailsPageProps> = ({
  studentId,
  onBack,
}) => {
  const isNew = studentId === "new";
  const [isEditMode, setIsEditMode] = useState(isNew);
  const [photoPath, setPhotoPath] = useState<string | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);

  const {
    control,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors },
  } = useForm<StudentFormValues>({
    resolver: zodResolver(studentSchema) as Resolver<StudentFormValues>,
    defaultValues: {
      name: "",
      student_id: "",
      school: "",
      class: "",
      section: "",
      gender: "",
      age: undefined,
      blood_group: "",
      admission_year: new Date().getFullYear(),
      father: "",
      mother: "",
      mobile: "",
      village: "",
      taluk: "",
      district: "",
      state: "Karnataka",
      has_aadhaar: false,
      has_birth_certificate: false,
      has_fee_receipt: false,
      has_profile_photo: false,
      paid_amount: 0,
      balance_amount: 0,
      payment_status: "Pending",
      payment_date: new Date().toISOString().slice(0, 10),
      remarks: "",
    },
  });

  const watchPaid = watch("paid_amount");
  const watchBalance = watch("balance_amount");

  // Auto-calculate payment status based on paid & balance
  useEffect(() => {
    if (watchPaid > 0 && watchBalance <= 0) {
      setValue("payment_status", "Paid");
    } else if (watchPaid > 0 && watchBalance > 0) {
      setValue("payment_status", "Partial");
    } else {
      setValue("payment_status", "Pending");
    }
  }, [watchPaid, watchBalance, setValue]);

  const loadStudentData = async () => {
    if (isNew) return;
    try {
      const data = await window.electronAPI.getStudent(studentId as number);
      if (data) {
        setIsFavorite(data.is_favorite === 1);
        // Normalize saved profile photo path to a file:// URL so <img src> loads correctly in renderer
        const normalizeToFileUrl = (p?: string | null) => {
          if (!p) return null;
          if (p.startsWith("file://")) return p;
          // Convert Windows backslashes to forward slashes
          const forward = p.replace(/\\/g, "/");
          // If already looks like an absolute path, prepend file:///
          if (forward[0] === "/" || /^[a-zA-Z]:\//.test(forward)) {
            return `file:///${forward.replace(/^\/*/, "")}`;
          }
          return forward;
        };
        console.log(data);
        setPhotoPath(normalizeToFileUrl(data.profile_photo_path) || null);

        // Reset form values
        reset({
          name: data.name,
          student_id: data.student_id,
          school: data.school || "",
          class: data.class || "",
          section: data.section || "",
          gender: data.gender || "",
          age: data.age || undefined,
          blood_group: data.blood_group || "",
          admission_year: data.admission_year || new Date().getFullYear(),
          father: data.father || "",
          mother: data.mother || "",
          mobile: data.mobile || "",
          village: data.village || "",
          taluk: data.taluk || "",
          district: data.district || "",
          state: data.state || "Karnataka",
          has_aadhaar: data.has_aadhaar === 1,
          has_birth_certificate: data.has_birth_certificate === 1,
          has_fee_receipt: data.has_fee_receipt === 1,
          has_profile_photo: data.has_profile_photo === 1,
          paid_amount: data.paid_amount || 0,
          balance_amount: data.balance_amount || 0,
          payment_status: data.payment_status || "Pending",
          payment_date:
            data.payment_date || new Date().toISOString().slice(0, 10),
          remarks: data.remarks || "",
        });
      }
    } catch (err: any) {
      toast.error(`Failed to load student profile: ${err.message}`);
    }
  };

  useEffect(() => {
    loadStudentData();
  }, [studentId]);

  // Handle Photo Picker
  const handleSelectPhoto = async () => {
    try {
      const path = await window.electronAPI.selectProfileImage();
      if (path) {
        setPhotoPath(path);
        setValue("has_profile_photo", true);
        toast.success("Profile photo uploaded.");
      }
    } catch (err: any) {
      toast.error(`Photo upload failed: ${err.message}`);
    }
  };

  const handleToggleFavorite = async () => {
    if (isNew) {
      setIsFavorite(!isFavorite);
      return;
    }
    const success = await window.electronAPI.toggleFavorite(
      studentId as number,
      !isFavorite,
    );
    if (success) {
      setIsFavorite(!isFavorite);
      toast.success(
        !isFavorite
          ? "Student pinned to favorites."
          : "Student removed from favorites.",
      );
    }
  };

  const handleDelete = async () => {
    if (isNew) return;
    if (
      confirm(
        "Are you sure you want to permanently delete this student record?",
      )
    ) {
      const ok = await window.electronAPI.deleteStudent(studentId as number);
      if (ok) {
        toast.success("Record deleted.");
        onBack();
      }
    }
  };

  const handleCopyDetails = () => {
    const values = watch();
    const docString = [
      values.has_aadhaar ? "✓ Aadhaar" : "✗ Aadhaar",
      values.has_birth_certificate
        ? "✓ Birth Certificate"
        : "✗ Birth Certificate",
      values.has_fee_receipt ? "✓ Fee Receipt" : "✗ Fee Receipt",
      photoPath ? "✓ Profile Photo" : "✗ Profile Photo",
    ].join(", ");

    const text = `
VJB Docs - Student Profile Details
----------------------------------
Student ID    : ${values.student_id || "N/A"}
Name          : ${values.name}
School        : ${values.school || "N/A"}
Class & Sec   : ${values.class} - ${values.section}
Gender / Age  : ${values.gender || "N/A"} / ${values.age || "N/A"}
Admission Year: ${values.admission_year || "N/A"}

Parent Details:
Father Name   : ${values.father || "N/A"}
Mother Name   : ${values.mother || "N/A"}
Mobile        : ${values.mobile || "N/A"}

Address Details:
Village / Area: ${values.village || "N/A"}
Taluk / Dist  : ${values.taluk || "N/A"} / ${values.district || "N/A"}
State         : ${values.state || "Karnataka"}

Financials:
Fees Status   : ${values.payment_status}
Amount Paid   : ₹${values.paid_amount}
Balance Due   : ₹${values.balance_amount}
Payment Date  : ${values.payment_date || "N/A"}

Documents Status:
${docString}

Remarks / Notes:
${values.remarks || "No remarks."}
    `.trim();

    navigator.clipboard.writeText(text);
    toast.success("Formatted details copied to clipboard!");
  };

  const handlePrint = async () => {
    toast.loading("Preparing print preview...");
    setTimeout(async () => {
      await window.electronAPI.printProfile();
      toast.dismiss();
    }, 500);
  };

  const onSubmit: SubmitHandler<StudentFormValues> = async (values) => {
    try {
      const studentData: Student = {
        id: isNew ? undefined : (studentId as number),
        student_id: values.student_id || `STU-${Date.now()}`,
        name: values.name,
        school: values.school || "",
        class: values.class || "",
        section: values.section || "",
        gender: values.gender || "",
        age: values.age ?? 0,
        blood_group: values.blood_group || "",
        admission_year: values.admission_year ?? new Date().getFullYear(),
        father: values.father || "",
        mother: values.mother || "",
        mobile: values.mobile || "",
        village: values.village || "",
        taluk: values.taluk || "",
        district: values.district || "",
        state: values.state || "Karnataka",
        has_aadhaar: values.has_aadhaar ? 1 : 0,
        has_birth_certificate: values.has_birth_certificate ? 1 : 0,
        has_fee_receipt: values.has_fee_receipt ? 1 : 0,
        has_profile_photo: photoPath ? 1 : 0,
        profile_photo_path: photoPath || undefined,
        paid_amount: values.paid_amount,
        balance_amount: values.balance_amount,
        payment_status: values.payment_status,
        payment_date: values.payment_date,
        remarks: values.remarks,
        is_favorite: isFavorite ? 1 : 0,
      };

      await window.electronAPI.saveStudent(studentData);
      console.log(studentData);
      toast.success(
        isNew ? "New student profile created!" : "Student profile updated.",
      );

      if (isNew) {
        onBack();
      } else {
        setIsEditMode(false);
        loadStudentData();
      }
    } catch (err: any) {
      toast.error(`Save failed: ${err.message}`);
    }
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        gap: 4,
        p: 0,
      }}
      className="printable-area"
    >
      {/* Print CSS Inject */}
      <style>
        {`
          @media print {
            body * {
              visibility: hidden;
            }
            .printable-area, .printable-area * {
              visibility: visible;
            }
            .printable-area {
              position: absolute;
              left: 0;
              top: 0;
              width: 100%;
              padding: 0;
            }
            .no-print {
              display: none !important;
            }
          }
        `}
      </style>

      {/* Action Header */}
      <Box
        className="no-print"
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          px: 4,
          pt: 4,
        }}
      >
        <Button
          startIcon={<ArrowLeft size={16} />}
          onClick={onBack}
          variant="text"
        >
          Back to Students
        </Button>
        <Box sx={{ display: "flex", gap: 2 }}>
          <IconButton
            onClick={handleToggleFavorite}
            sx={{ color: isFavorite ? "warning.main" : "text.disabled" }}
          >
            <Star size={20} fill={isFavorite ? "currentColor" : "none"} />
          </IconButton>
          {!isNew && (
            <>
              <Button
                startIcon={<Copy size={16} />}
                onClick={handleCopyDetails}
                variant="outlined"
              >
                Copy Details
              </Button>
              <Button
                startIcon={<Printer size={16} />}
                onClick={handlePrint}
                variant="outlined"
              >
                Print Profile
              </Button>
              <Button
                startIcon={<Trash2 size={16} />}
                onClick={handleDelete}
                variant="outlined"
                color="error"
              >
                Delete
              </Button>
            </>
          )}
          {!isEditMode && (
            <Button
              startIcon={<Edit2 size={16} />}
              onClick={() => setIsEditMode(true)}
              variant="contained"
            >
              Edit Profile
            </Button>
          )}
        </Box>
      </Box>

      {/* Main Student Profile Card */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={4} sx={{ px: 4 }}>
          {/* Left Column: Picture and Documents checklist */}
          <Grid size={{ xs: 12, md: 4 }} className="no-print">
            <Stack spacing={4}>
              {/* Photo Box */}
              <Card sx={{ textAlign: "center", p: 4, position: "relative" }}>
                <Box sx={{ display: "flex", justifyContent: "center", mb: 3 }}>
                  <Box sx={{ position: "relative" }}>
                    <>{console.log(photoPath)}</>
                    <Avatar
                      src={photoPath || undefined}
                      sx={{
                        width: 140,
                        height: 140,
                        fontSize: "3rem",
                        border: "3px solid white",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.1)",
                      }}
                    >
                      {watch("name") ? watch("name")[0].toUpperCase() : "S"}
                    </Avatar>
                    {isEditMode && (
                      <IconButton
                        onClick={handleSelectPhoto}
                        sx={{
                          position: "absolute",
                          bottom: 0,
                          right: 0,
                          bgcolor: "primary.main",
                          color: "white",
                          "&:hover": { bgcolor: "primary.dark" },
                          boxShadow: "0 2px 5px rgba(0,0,0,0.2)",
                        }}
                        size="small"
                      >
                        <Camera size={16} />
                      </IconButton>
                    )}
                  </Box>
                </Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {watch("name") || "Student Profile"}
                </Typography>
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ mb: 1 }}
                >
                  Student Passport size photo ( ವಿದ್ಯಾರ್ಥಿಯ ಪಾಸ್‌ಪೋರ್ಟ್ ಗಾತ್ರದ
                  ಫೋಟೋ )
                </Typography>

                <CardContent>
                  <Controller
                    name="has_birth_certificate"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Switch
                            checked={field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            disabled={!isEditMode}
                          />
                        }
                        label={
                          <Typography
                            variant="body2"
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            {field.value ? (
                              <CheckCircle2 size={16} color="green" />
                            ) : (
                              <AlertCircle size={16} color="red" />
                            )}
                            Birth Certificate
                          </Typography>
                        }
                      />
                    )}
                  />

                  <Controller
                    name="has_fee_receipt"
                    control={control}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Switch
                            checked={field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                            disabled={!isEditMode}
                          />
                        }
                        label={
                          <Typography
                            variant="body2"
                            sx={{
                              display: "flex",
                              alignItems: "center",
                              gap: 1,
                            }}
                          >
                            {field.value ? (
                              <CheckCircle2 size={16} color="green" />
                            ) : (
                              <AlertCircle size={16} color="red" />
                            )}
                            Fee Receipt
                          </Typography>
                        }
                      />
                    )}
                  />
                </CardContent>
              </Card>
            </Stack>
          </Grid>

          {/* Right Column: Profile data forms */}
          <Grid size={{ xs: 12, md: 8 }}>
            <Card>
              <CardContent
                sx={{ display: "flex", flexDirection: "column", gap: 4, p: 4 }}
              >
                {/* Print Header */}
                <Box
                  sx={{
                    display: "none",
                    textAlign: "center",
                    pb: 2,
                    borderBottom: "2px solid black",
                  }}
                  className="printable-only"
                >
                  <Typography variant="h4" sx={{ fontWeight: 800 }}>
                    VJB SCHOOL DETAILS
                  </Typography>
                  <Typography variant="body2">
                    Student Profile Dossier
                  </Typography>
                </Box>

                {/* Section 1: Personal Info */}
                <Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 2, color: "primary.main" }}
                  >
                    Student Information
                  </Typography>
                  <Divider sx={{ mb: 3 }} />

                  <Grid container spacing={3}>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="name"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Student Name ( ವಿದ್ಯಾರ್ಥಿಯ ಹೆಸರು ) *"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                            error={!!errors.name}
                            helperText={errors.name?.message}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <Controller
                        name="student_id"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Student ID / Roll No"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Controller
                        name="school"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="School Name, Address and Phone Number ( ಶಾಲೆಯ ಹೆಸರು, ವಿಳಾಸ ಮತ್ತು ದೂರವಾಣಿ ಸಂಖ್ಯೆ )"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Controller
                        name="class"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Student Class & Section ( ವಿದ್ಯಾರ್ಥಿಯ ತರಗತಿ ಮತ್ತು ವಿಭಾಗ ) *"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Controller
                        name="section"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Section ( ವಿಭಾಗ )"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="gender"
                        control={control}
                        render={({ field }) => (
                          <FormControl
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          >
                            <InputLabel>Gender</InputLabel>
                            <Select {...field} label="Gender">
                              <MenuItem value="Male">Male</MenuItem>
                              <MenuItem value="Female">Female</MenuItem>
                              <MenuItem value="Other">Other</MenuItem>
                            </Select>
                          </FormControl>
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="age"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Age"
                            type="number"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="blood_group"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Blood Group"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="admission_year"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Admission Year"
                            type="number"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Box>

                {/* Section 2: Parents Info */}
                <Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 2, color: "primary.main" }}
                  >
                    Parent Information
                  </Typography>
                  <Divider sx={{ mb: 2.5 }} />

                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Controller
                        name="father"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Parent Name ( ಪೋಷಕರ ಹೆಸರು ) *"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Controller
                        name="mother"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Mother Name ( ತಾಯಿ ಹೆಸರು )"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 4 }}>
                      <Controller
                        name="mobile"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Parent Whatsapp Number ( ಪೋಷಕರ ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ ) *"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Box>

                {/* Section 3: Address Info */}
                <Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 2, color: "primary.main" }}
                  >
                    Address Information
                  </Typography>
                  <Divider sx={{ mb: 3 }} />

                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="village"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Village / Area"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="taluk"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Taluk"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="district"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="District"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="state"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="State"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Box>

                {/* Section 4: Fees Details */}
                <Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 2, color: "primary.main" }}
                  >
                    Fees and Payments
                  </Typography>
                  <Divider sx={{ mb: 2.5 }} />

                  <Grid container spacing={2.5}>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="paid_amount"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Paid Amount (₹)"
                            type="number"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="balance_amount"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Balance Due (₹)"
                            type="number"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="payment_status"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Payment Status"
                            fullWidth
                            size="small"
                            disabled // Auto-calculated
                          />
                        )}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 3 }}>
                      <Controller
                        name="payment_date"
                        control={control}
                        render={({ field }) => (
                          <TextField
                            {...field}
                            label="Payment Date"
                            type="date"
                            fullWidth
                            size="small"
                            disabled={!isEditMode}
                            InputLabelProps={{ shrink: true }}
                          />
                        )}
                      />
                    </Grid>
                  </Grid>
                </Box>

                {/* Section 5: Notes & Remarks */}
                <Box>
                  <Typography
                    variant="subtitle1"
                    sx={{ fontWeight: 700, mb: 2, color: "primary.main" }}
                  >
                    Additional Remarks
                  </Typography>
                  <Divider sx={{ mb: 3 }} />
                  <Controller
                    name="remarks"
                    control={control}
                    render={({ field }) => (
                      <TextField
                        {...field}
                        label="Remarks / Notes"
                        multiline
                        rows={3}
                        fullWidth
                        size="small"
                        disabled={!isEditMode}
                      />
                    )}
                  />
                </Box>

                {/* Save Buttons */}
                {isEditMode && (
                  <Box
                    sx={{
                      display: "flex",
                      gap: 2,
                      justifyContent: "flex-end",
                      mt: 2,
                    }}
                    className="no-print"
                  >
                    <Button
                      variant="outlined"
                      startIcon={<X size={16} />}
                      onClick={() => {
                        if (isNew) onBack();
                        else setIsEditMode(false);
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="contained"
                      color="primary"
                      type="submit"
                      startIcon={<Save size={16} />}
                    >
                      Save Profile
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
};
