export interface RequestDetailItem {
  description?: string;
  expected_flow?: string;
  business_rules?: string;
  expected_output?: string;
  acceptance_criteria?: string;
  user_priority?: string;
  known_dependencies?: string;
  review_reason?: string;
}

// Optional read projection. Absent fields mean the fixture has no verified detail.
export interface RequestDetailContent {
  target_users?: string;
  business_owner_id?: string;
  business_pic_id?: string;
  desired_date?: string;
  urgency?: string;
  urgency_reason?: string;
  problem?: string;
  current_process?: string;
  objective?: string;
  concept_flow?: string;
  business_rules?: string;
  expected_outcome?: string;
  attachment_names?: string[];
  items?: Record<string, RequestDetailItem>;
}
