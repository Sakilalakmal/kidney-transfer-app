import { Router } from "express";
import sql from "mssql";
import { z } from "zod";

import { getDbPool } from "../config/db";
import { requireAuth, type AuthenticatedRequest } from "../middleware/auth";
import { requireRole } from "../middleware/role";

const donorProfileSchema = z.object({
  fullName: z.string().min(3).max(150),
  age: z.number().int().min(18).max(65),
  gender: z.string().min(1).max(20),
  district: z.string().min(2).max(100),
  bloodGroup: z.enum(["O", "A", "B", "AB"]),
  donorType: z.string().min(2).max(30),
  healthStatus: z.enum(["excellent", "good", "fair", "poor", "unfit"]),
  hlaData: z.enum(["high", "medium", "low", "unknown"]),
  crossmatchStatus: z.enum(["negative", "pending", "positive"]),
  kidneyFunctionStatus: z.string().min(2).max(20),
  infectionScreeningStatus: z.string().min(2).max(20),
  consentStatus: z.boolean(),
  hospitalName: z.string().min(2).max(150),
  availabilityStatus: z.enum(["available", "pending", "unavailable"]),
  phone: z.string().min(7).max(30),
});

const recipientProfileSchema = z.object({
  fullName: z.string().min(3).max(150),
  age: z.number().int().min(1).max(90),
  gender: z.string().min(1).max(20),
  district: z.string().min(2).max(100),
  bloodGroup: z.enum(["O", "A", "B", "AB"]),
  urgencyLevel: z.enum(["critical", "high", "medium", "low"]),
  hlaData: z.enum(["high", "medium", "low", "unknown"]),
  crossmatchStatus: z.enum(["negative", "pending", "positive"]),
  dialysisStatus: z.string().min(2).max(20),
  waitingTimeMonths: z.number().int().min(0),
  medicalReadinessStatus: z.enum(["fit", "pending", "unfit"]),
  hospitalName: z.string().min(2).max(150),
  phone: z.string().min(7).max(30),
});

const updateUserBasics = async (
  userId: number,
  input: { fullName: string; district: string; phone: string },
) => {
  const pool = await getDbPool();

  await pool
    .request()
    .input("userId", sql.Int, userId)
    .input("fullName", sql.NVarChar(150), input.fullName)
    .input("district", sql.NVarChar(100), input.district)
    .input("phone", sql.NVarChar(30), input.phone)
    .query(`
      UPDATE dbo.users
      SET
        full_name = @fullName,
        district = @district,
        phone = @phone,
        updated_at = SYSUTCDATETIME()
      WHERE id = @userId
    `);
};

const getDonorProfileByUserId = async (userId: number) => {
  const pool = await getDbPool();

  const result = await pool
    .request()
    .input("userId", sql.Int, userId)
    .query(`
      SELECT
        u.id AS user_id,
        u.full_name,
        u.email,
        u.phone,
        u.nic,
        u.role,
        u.district,
        dp.id,
        dp.blood_group,
        dp.age,
        dp.gender,
        dp.donor_type,
        dp.health_status,
        dp.hla_data,
        dp.crossmatch_status,
        dp.kidney_function_status,
        dp.infection_screening_status,
        dp.consent_status,
        dp.hospital_name,
        dp.availability_status,
        dp.created_at,
        dp.updated_at
      FROM dbo.donor_profiles dp
      INNER JOIN dbo.users u ON u.id = dp.user_id
      WHERE dp.user_id = @userId
    `);

  return result.recordset[0];
};

const getRecipientProfileByUserId = async (userId: number) => {
  const pool = await getDbPool();

  const result = await pool
    .request()
    .input("userId", sql.Int, userId)
    .query(`
      SELECT
        u.id AS user_id,
        u.full_name,
        u.email,
        u.phone,
        u.nic,
        u.role,
        u.district,
        rp.id,
        rp.blood_group,
        rp.age,
        rp.gender,
        rp.urgency_level,
        rp.hla_data,
        rp.crossmatch_status,
        rp.dialysis_status,
        rp.waiting_time_months,
        rp.medical_readiness_status,
        rp.hospital_name,
        rp.created_at,
        rp.updated_at
      FROM dbo.recipient_profiles rp
      INNER JOIN dbo.users u ON u.id = rp.user_id
      WHERE rp.user_id = @userId
    `);

  return result.recordset[0];
};

const mapDonorProfile = (record: Record<string, unknown>) => ({
  id: record.id,
  userId: record.user_id,
  fullName: record.full_name,
  email: record.email,
  phone: record.phone,
  nic: record.nic,
  role: record.role,
  district: record.district,
  bloodGroup: record.blood_group,
  age: record.age,
  gender: record.gender,
  donorType: record.donor_type,
  healthStatus: record.health_status,
  hlaData: record.hla_data,
  crossmatchStatus: record.crossmatch_status,
  kidneyFunctionStatus: record.kidney_function_status,
  infectionScreeningStatus: record.infection_screening_status,
  consentStatus: record.consent_status,
  hospitalName: record.hospital_name,
  availabilityStatus: record.availability_status,
  createdAt: record.created_at,
  updatedAt: record.updated_at,
});

const mapRecipientProfile = (record: Record<string, unknown>) => ({
  id: record.id,
  userId: record.user_id,
  fullName: record.full_name,
  email: record.email,
  phone: record.phone,
  nic: record.nic,
  role: record.role,
  district: record.district,
  bloodGroup: record.blood_group,
  age: record.age,
  gender: record.gender,
  urgencyLevel: record.urgency_level,
  hlaData: record.hla_data,
  crossmatchStatus: record.crossmatch_status,
  dialysisStatus: record.dialysis_status,
  waitingTimeMonths: record.waiting_time_months,
  medicalReadinessStatus: record.medical_readiness_status,
  hospitalName: record.hospital_name,
  createdAt: record.created_at,
  updatedAt: record.updated_at,
});

export const profileRouter = Router();

profileRouter.get(
  "/donor/me",
  requireAuth,
  requireRole("donor"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const profile = await getDonorProfileByUserId(req.user!.id);

      if (!profile) {
        return res.status(404).json({
          message: "Donor profile not found.",
        });
      }

      return res.json({
        profile: mapDonorProfile(profile),
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to fetch donor profile.",
        error: error instanceof Error ? error.message : "Unknown server error",
      });
    }
  },
);

profileRouter.post(
  "/donor/me",
  requireAuth,
  requireRole("donor"),
  async (req: AuthenticatedRequest, res) => {
    const parsed = donorProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid donor profile data.",
        errors: parsed.error.flatten(),
      });
    }

    try {
      const pool = await getDbPool();
      const existing = await getDonorProfileByUserId(req.user!.id);

      if (existing) {
        return res.status(409).json({
          message: "Donor profile already exists. Use PUT to update it.",
        });
      }

      await updateUserBasics(req.user!.id, parsed.data);

      const result = await pool
        .request()
        .input("userId", sql.Int, req.user!.id)
        .input("bloodGroup", sql.NVarChar(5), parsed.data.bloodGroup)
        .input("age", sql.Int, parsed.data.age)
        .input("gender", sql.NVarChar(20), parsed.data.gender)
        .input("donorType", sql.NVarChar(30), parsed.data.donorType)
        .input("healthStatus", sql.NVarChar(20), parsed.data.healthStatus)
        .input("hlaData", sql.NVarChar(20), parsed.data.hlaData)
        .input("crossmatchStatus", sql.NVarChar(20), parsed.data.crossmatchStatus)
        .input(
          "kidneyFunctionStatus",
          sql.NVarChar(20),
          parsed.data.kidneyFunctionStatus,
        )
        .input(
          "infectionScreeningStatus",
          sql.NVarChar(20),
          parsed.data.infectionScreeningStatus,
        )
        .input("consentStatus", sql.Bit, parsed.data.consentStatus)
        .input("hospitalName", sql.NVarChar(150), parsed.data.hospitalName)
        .input(
          "availabilityStatus",
          sql.NVarChar(20),
          parsed.data.availabilityStatus,
        )
        .query(`
          INSERT INTO dbo.donor_profiles (
            user_id,
            blood_group,
            age,
            gender,
            donor_type,
            health_status,
            hla_data,
            crossmatch_status,
            kidney_function_status,
            infection_screening_status,
            consent_status,
            hospital_name,
            availability_status
          )
          VALUES (
            @userId,
            @bloodGroup,
            @age,
            @gender,
            @donorType,
            @healthStatus,
            @hlaData,
            @crossmatchStatus,
            @kidneyFunctionStatus,
            @infectionScreeningStatus,
            @consentStatus,
            @hospitalName,
            @availabilityStatus
          )
        `);

      const profile = await getDonorProfileByUserId(req.user!.id);

      return res.status(201).json({
        message: "Donor profile created.",
        profile: mapDonorProfile(profile),
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to create donor profile.",
        error: error instanceof Error ? error.message : "Unknown server error",
      });
    }
  },
);

profileRouter.put(
  "/donor/me",
  requireAuth,
  requireRole("donor"),
  async (req: AuthenticatedRequest, res) => {
    const parsed = donorProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid donor profile data.",
        errors: parsed.error.flatten(),
      });
    }

    try {
      const pool = await getDbPool();
      const existing = await getDonorProfileByUserId(req.user!.id);

      if (!existing) {
        return res.status(404).json({
          message: "Donor profile not found.",
        });
      }

      await updateUserBasics(req.user!.id, parsed.data);

      await pool
        .request()
        .input("userId", sql.Int, req.user!.id)
        .input("bloodGroup", sql.NVarChar(5), parsed.data.bloodGroup)
        .input("age", sql.Int, parsed.data.age)
        .input("gender", sql.NVarChar(20), parsed.data.gender)
        .input("donorType", sql.NVarChar(30), parsed.data.donorType)
        .input("healthStatus", sql.NVarChar(20), parsed.data.healthStatus)
        .input("hlaData", sql.NVarChar(20), parsed.data.hlaData)
        .input("crossmatchStatus", sql.NVarChar(20), parsed.data.crossmatchStatus)
        .input(
          "kidneyFunctionStatus",
          sql.NVarChar(20),
          parsed.data.kidneyFunctionStatus,
        )
        .input(
          "infectionScreeningStatus",
          sql.NVarChar(20),
          parsed.data.infectionScreeningStatus,
        )
        .input("consentStatus", sql.Bit, parsed.data.consentStatus)
        .input("hospitalName", sql.NVarChar(150), parsed.data.hospitalName)
        .input(
          "availabilityStatus",
          sql.NVarChar(20),
          parsed.data.availabilityStatus,
        )
        .query(`
          UPDATE dbo.donor_profiles
          SET
            blood_group = @bloodGroup,
            age = @age,
            gender = @gender,
            donor_type = @donorType,
            health_status = @healthStatus,
            hla_data = @hlaData,
            crossmatch_status = @crossmatchStatus,
            kidney_function_status = @kidneyFunctionStatus,
            infection_screening_status = @infectionScreeningStatus,
            consent_status = @consentStatus,
            hospital_name = @hospitalName,
            availability_status = @availabilityStatus,
            updated_at = SYSUTCDATETIME()
          WHERE user_id = @userId
        `);

      const profile = await getDonorProfileByUserId(req.user!.id);

      return res.json({
        message: "Donor profile updated.",
        profile: mapDonorProfile(profile),
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to update donor profile.",
        error: error instanceof Error ? error.message : "Unknown server error",
      });
    }
  },
);

profileRouter.get(
  "/recipient/me",
  requireAuth,
  requireRole("recipient"),
  async (req: AuthenticatedRequest, res) => {
    try {
      const profile = await getRecipientProfileByUserId(req.user!.id);

      if (!profile) {
        return res.status(404).json({
          message: "Recipient profile not found.",
        });
      }

      return res.json({
        profile: mapRecipientProfile(profile),
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to fetch recipient profile.",
        error: error instanceof Error ? error.message : "Unknown server error",
      });
    }
  },
);

profileRouter.post(
  "/recipient/me",
  requireAuth,
  requireRole("recipient"),
  async (req: AuthenticatedRequest, res) => {
    const parsed = recipientProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid recipient profile data.",
        errors: parsed.error.flatten(),
      });
    }

    try {
      const pool = await getDbPool();
      const existing = await getRecipientProfileByUserId(req.user!.id);

      if (existing) {
        return res.status(409).json({
          message: "Recipient profile already exists. Use PUT to update it.",
        });
      }

      await updateUserBasics(req.user!.id, parsed.data);

      await pool
        .request()
        .input("userId", sql.Int, req.user!.id)
        .input("bloodGroup", sql.NVarChar(5), parsed.data.bloodGroup)
        .input("age", sql.Int, parsed.data.age)
        .input("gender", sql.NVarChar(20), parsed.data.gender)
        .input("urgencyLevel", sql.NVarChar(20), parsed.data.urgencyLevel)
        .input("hlaData", sql.NVarChar(20), parsed.data.hlaData)
        .input("crossmatchStatus", sql.NVarChar(20), parsed.data.crossmatchStatus)
        .input("dialysisStatus", sql.NVarChar(20), parsed.data.dialysisStatus)
        .input(
          "waitingTimeMonths",
          sql.Int,
          parsed.data.waitingTimeMonths,
        )
        .input(
          "medicalReadinessStatus",
          sql.NVarChar(20),
          parsed.data.medicalReadinessStatus,
        )
        .input("hospitalName", sql.NVarChar(150), parsed.data.hospitalName)
        .query(`
          INSERT INTO dbo.recipient_profiles (
            user_id,
            blood_group,
            age,
            gender,
            urgency_level,
            hla_data,
            crossmatch_status,
            dialysis_status,
            waiting_time_months,
            medical_readiness_status,
            hospital_name
          )
          VALUES (
            @userId,
            @bloodGroup,
            @age,
            @gender,
            @urgencyLevel,
            @hlaData,
            @crossmatchStatus,
            @dialysisStatus,
            @waitingTimeMonths,
            @medicalReadinessStatus,
            @hospitalName
          )
        `);

      const profile = await getRecipientProfileByUserId(req.user!.id);

      return res.status(201).json({
        message: "Recipient profile created.",
        profile: mapRecipientProfile(profile),
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to create recipient profile.",
        error: error instanceof Error ? error.message : "Unknown server error",
      });
    }
  },
);

profileRouter.put(
  "/recipient/me",
  requireAuth,
  requireRole("recipient"),
  async (req: AuthenticatedRequest, res) => {
    const parsed = recipientProfileSchema.safeParse(req.body);

    if (!parsed.success) {
      return res.status(400).json({
        message: "Invalid recipient profile data.",
        errors: parsed.error.flatten(),
      });
    }

    try {
      const pool = await getDbPool();
      const existing = await getRecipientProfileByUserId(req.user!.id);

      if (!existing) {
        return res.status(404).json({
          message: "Recipient profile not found.",
        });
      }

      await updateUserBasics(req.user!.id, parsed.data);

      await pool
        .request()
        .input("userId", sql.Int, req.user!.id)
        .input("bloodGroup", sql.NVarChar(5), parsed.data.bloodGroup)
        .input("age", sql.Int, parsed.data.age)
        .input("gender", sql.NVarChar(20), parsed.data.gender)
        .input("urgencyLevel", sql.NVarChar(20), parsed.data.urgencyLevel)
        .input("hlaData", sql.NVarChar(20), parsed.data.hlaData)
        .input("crossmatchStatus", sql.NVarChar(20), parsed.data.crossmatchStatus)
        .input("dialysisStatus", sql.NVarChar(20), parsed.data.dialysisStatus)
        .input(
          "waitingTimeMonths",
          sql.Int,
          parsed.data.waitingTimeMonths,
        )
        .input(
          "medicalReadinessStatus",
          sql.NVarChar(20),
          parsed.data.medicalReadinessStatus,
        )
        .input("hospitalName", sql.NVarChar(150), parsed.data.hospitalName)
        .query(`
          UPDATE dbo.recipient_profiles
          SET
            blood_group = @bloodGroup,
            age = @age,
            gender = @gender,
            urgency_level = @urgencyLevel,
            hla_data = @hlaData,
            crossmatch_status = @crossmatchStatus,
            dialysis_status = @dialysisStatus,
            waiting_time_months = @waitingTimeMonths,
            medical_readiness_status = @medicalReadinessStatus,
            hospital_name = @hospitalName,
            updated_at = SYSUTCDATETIME()
          WHERE user_id = @userId
        `);

      const profile = await getRecipientProfileByUserId(req.user!.id);

      return res.json({
        message: "Recipient profile updated.",
        profile: mapRecipientProfile(profile),
      });
    } catch (error) {
      return res.status(500).json({
        message: "Failed to update recipient profile.",
        error: error instanceof Error ? error.message : "Unknown server error",
      });
    }
  },
);

