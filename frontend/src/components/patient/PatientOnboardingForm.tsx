"use client";
import { userAuthStore } from "@/store/authStore";
import { Phone, User } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { ChangeEvent, useState } from "react";
import { Card, CardContent } from "../ui/card";
import { Label } from "../ui/label";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { Alert, AlertDescription } from "../ui/alert";
import { Textarea } from "../ui/textarea";

interface EmerfencyContact {
  name: string;
  phone: string;
  relationship: string;
}
interface MedicalHistory {
  allergies: string;
  currentMedications: string;
  chronicConditions: string;
}

interface PatientOnboardingData {
  phone: string;
  dob: string;
  gender: string;
  bloodGroup?: string;
  emergencyContact: EmerfencyContact;
  medicalHistory: MedicalHistory;
}
const PatientOnboardingForm = () => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [phoneError, setPhoneError] = useState<string>("");
  const [emergencyNameError, setEmergencyNameError] = useState<string>("");
  const [emergencyPhoneError, setEmergencyPhoneError] = useState<string>("");
  const [formData, setFormData] = useState<PatientOnboardingData>({
    phone: "",
    dob: "",
    gender: "",
    bloodGroup: "",
    emergencyContact: {
      name: "",
      phone: "",
      relationship: "",
    },
    medicalHistory: {
      allergies: "",
      currentMedications: "",
      chronicConditions: "",
    },
  });

  const validatePhone = (value: string): boolean => {
    // Allow optional +91 or 0 prefix, then exactly 10 digits
    const digits = value.replace(/^(\+91|0)/, "").replace(/\s/g, "");
    return /^[6-9]\d{9}$/.test(digits);
  };

  const validateName = (value: string): boolean => {
    // Only letters, spaces, dots, hyphens; at least 2 chars
    return /^[A-Za-z][A-Za-z .'-]{1,}$/.test(value.trim());
  };

  const { updateProfile, user, loading } = userAuthStore();
  const router = useRouter();

  const handleInputChnage = (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (name === "phone") {
      if (!value) {
        setPhoneError("Phone number is required.");
      } else if (!validatePhone(value)) {
        setPhoneError("Please enter a valid 10-digit phone number (e.g. 9876543210).");
      } else {
        setPhoneError("");
      }
    }
  };

  const handleSelectChange = (name: string, value: string): void => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEmergencyContactChnage = (
    field: keyof EmerfencyContact,
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      emergencyContact: {
        ...prev.emergencyContact,
        [field]: value,
      },
    }));

    if (field === "name") {
      if (!value) {
        setEmergencyNameError("Contact name is required.");
      } else if (!validateName(value)) {
        setEmergencyNameError("Enter a real name (letters only, min 2 characters).");
      } else {
        setEmergencyNameError("");
      }
    }

    if (field === "phone") {
      if (!value) {
        setEmergencyPhoneError("Contact phone number is required.");
      } else if (!validatePhone(value)) {
        setEmergencyPhoneError("Please enter a valid 10-digit phone number (e.g. 9876543210).");
      } else {
        setEmergencyPhoneError("");
      }
    }
  };

  const handleMedicalHistoryChnage = (
    field: keyof MedicalHistory,
    value: string
  ): void => {
    setFormData((prev) => ({
      ...prev,
      medicalHistory: {
        ...prev.medicalHistory,
        [field]: value,
      },
    }));
  };

  const handleSubmit = async (): Promise<void> => {
    try {
      await updateProfile({
        Phone: formData.phone,
        dob: formData.dob,
        gender: formData.gender,
        bloodGroup: formData.bloodGroup,
        emergencyContact: formData.emergencyContact,
        medicalHistory: formData.medicalHistory,
      });
      router.push("/");
    } catch (error) {
      console.error("Profile update failed", error);
    }
  };
  const handleNext = (): void => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = (): void => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome {user?.name} to MediCare+
        </h1>
        <p className="text-gray-600">
          Complete your profile to start booking appointment
        </p>
      </div>

      {/* Progress step */}
      <div className="flex items-center justify-center mb-8">
        <div className="flex items-center">
          {[1, 2, 3].map((step) => (
            <React.Fragment key={step}>
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  currentStep >= step
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "border-gray-300 text-gray-400"
                }`}
              >
                {step}
              </div>

              {step < 3 && (
                <div
                  className={`w-20 h-1 ${
                    currentStep > step ? "bg-blue-600" : "bg-gray-300"
                  }`}
                ></div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      <Card className="shadow-lg">
        <CardContent className="p-8">
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2 mb-6">
                <User className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-semibold">Basic Information</h2>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={formData.phone}
                    placeholder="e.g. 9876543210"
                    onChange={handleInputChnage}
                    maxLength={13}
                    required
                    className={phoneError ? "border-red-500 focus-visible:ring-red-500" : ""}
                  />
                  {phoneError && (
                    <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                      <span>⚠</span> {phoneError}
                    </p>
                  )}
                  {!phoneError && formData.phone && validatePhone(formData.phone) && (
                    <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                      <span>✓</span> Valid phone number
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="dob">Date of Birth </Label>
                  <Input
                    id="dob"
                    name="dob"
                    type="date"
                    value={formData.dob}
                    onChange={handleInputChnage}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select
                    value={formData.gender}
                    onValueChange={(value) =>
                      handleSelectChange("gender", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender"></SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bloodGroup">Blood Group</Label>
                  <Select
                    value={formData.bloodGroup}
                    onValueChange={(value) =>
                      handleSelectChange("bloodGroup", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select blood group"></SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="A+">A+</SelectItem>
                      <SelectItem value="A-">A-</SelectItem>
                      <SelectItem value="B+">B+</SelectItem>
                      <SelectItem value="B-">B-</SelectItem>
                      <SelectItem value="AB+">AB+</SelectItem>
                      <SelectItem value="AB-">AB-</SelectItem>
                      <SelectItem value="O+">O+</SelectItem>
                      <SelectItem value="O-">O-</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2 mb-6">
                <Phone className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-semibold">Emergency Contact</h2>
              </div>
              <Alert>
                <AlertDescription>
                    This information will be used to contact someone on your behalf in case of emergency during consultations.
                </AlertDescription>
              </Alert>
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="emergencyName">Contact Name</Label>
                   <Input
                    id="emergencyName"
                    value={formData.emergencyContact.name}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        handleEmergencyContactChnage('name', e.target.value)
                    }
                    placeholder="e.g. Ravi Kumar"
                    required
                    className={emergencyNameError ? "border-red-500 focus-visible:ring-red-500" : ""}
                   />
                   {emergencyNameError && (
                     <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                       <span>⚠</span> {emergencyNameError}
                     </p>
                   )}
                   {!emergencyNameError && formData.emergencyContact.name && validateName(formData.emergencyContact.name) && (
                     <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                       <span>✓</span> Valid name
                     </p>
                   )}
                </div>


                    <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="emergencyPhone">Contact Phone</Label>
                   <Input
                    id="emergencyPhone"
                    type="tel"
                    value={formData.emergencyContact.phone}
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                        handleEmergencyContactChnage('phone', e.target.value)
                    }
                    placeholder="e.g. 9876543210"
                    maxLength={13}
                    required
                    className={emergencyPhoneError ? "border-red-500 focus-visible:ring-red-500" : ""}
                   />
                   {emergencyPhoneError && (
                     <p className="text-sm text-red-500 mt-1 flex items-center gap-1">
                       <span>⚠</span> {emergencyPhoneError}
                     </p>
                   )}
                   {!emergencyPhoneError && formData.emergencyContact.phone && validatePhone(formData.emergencyContact.phone) && (
                     <p className="text-sm text-green-600 mt-1 flex items-center gap-1">
                       <span>✓</span> Valid phone number
                     </p>
                   )}
                </div>

                  <div className="space-y-2">
                  <Label htmlFor="relationship">Relationship</Label>
                  <Select
                    value={formData.emergencyContact.relationship}
                    onValueChange={(value) =>
                      handleEmergencyContactChnage("relationship", value)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select relationship"></SelectValue>
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="spouse">Spouse</SelectItem>
                      <SelectItem value="parent">Parent</SelectItem>
                      <SelectItem value="child">Child</SelectItem>
                      <SelectItem value="sibling">Sibling</SelectItem>
                      <SelectItem value="friend">Friend</SelectItem>
                      <SelectItem value="relative">Relative</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

              </div>
            </div>
          )}


           {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex items-center space-x-2 mb-6">
                <Phone className="w-5 h-5 text-blue-600" />
                <h2 className="text-xl font-semibold">Medical Infomation</h2>
              </div>
              <Alert>
                <AlertDescription>
                    This information helps doctors provide better care. All information is kept confidential and secure
                </AlertDescription>
              </Alert>
                <div className="space-y-6">
                    <div className="space-y-2">
                        <Label htmlFor="allergies">Known Allergies</Label>
                   <Textarea
                    id="allergies"
                    value={formData.medicalHistory.allergies}
                    onChange={(e:ChangeEvent<HTMLTextAreaElement>) => 
                        handleMedicalHistoryChnage("allergies",e.target.value)
                    }
                    placeholder="e.g., Penicillin, Peanuts, Dust (or write 'None' if no known allergies" 
                    rows={3}
                   />
                    </div>


                                        <div className="space-y-2">
                        <Label htmlFor="currentMedications">Current Medications</Label>
                   <Textarea
                    id="currentMedications"
                    value={formData.medicalHistory.currentMedications}
                    onChange={(e:ChangeEvent<HTMLTextAreaElement>) => 
                        handleMedicalHistoryChnage("currentMedications",e.target.value)
                    }
                    placeholder="List any medications you're currently taking (or write 'None' if not taking any)" 
                    rows={3}
                   />
                    </div>


           <div className="space-y-2">
                        <Label htmlFor="chronicConditions">Known Allergies</Label>
                   <Textarea
                    id="chronicConditions"
                    value={formData.medicalHistory.chronicConditions}
                    onChange={(e:ChangeEvent<HTMLTextAreaElement>) => 
                        handleMedicalHistoryChnage("chronicConditions",e.target.value)
                    }
                    placeholder="e.g., Diabetes, Hypertension, Asthma (or write 'None' if no chronic conditions)" 
                    rows={3}
                   />
                    </div>


                </div>
            </div>
          )}

          <div className="flex justify-between pt-8">
            <Button
              type="button"
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
            >
              Previous
            </Button>

            {currentStep < 3 ? (
              <Button
                type="button"
                onClick={handleNext}
                disabled={
                  (currentStep === 1 &&
                    (!formData.phone || !formData.dob || !formData.gender || !validatePhone(formData.phone))) ||
                  (currentStep === 2 &&
                    (!formData.emergencyContact.name ||
                      !formData.emergencyContact.phone ||
                      !formData.emergencyContact.relationship ||
                      !validateName(formData.emergencyContact.name) ||
                      !validatePhone(formData.emergencyContact.phone))) ||
                  (currentStep === 3 &&
                    (!formData.medicalHistory.allergies ||
                      !formData.medicalHistory.chronicConditions ||
                      !formData.medicalHistory.currentMedications))
                }
              >Next</Button>
            ) : (
              <Button
               type="button"
               onClick={handleSubmit}
               disabled={loading}
               className="bg-green-600 hover:bg-green-700"
              >
                {loading ? "Completing Setup...": "Complete Profile"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PatientOnboardingForm;
