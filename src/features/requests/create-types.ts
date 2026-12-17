export type RequestType = "EXISTING_APPLICATION" | "NEW_APPLICATION";
export type UserPriority = "LOW" | "MEDIUM" | "HIGH";

export interface RequestFormItem {
  client_key: string;
  title: string;
  description: string;
  expected_flow: string;
  business_rules: string;
  expected_output: string;
  acceptance_criteria: string;
  user_priority: UserPriority | "";
  known_dependencies: string;
}

export interface RequestFormDraft {
  type: RequestType | "";
  title: string;
  application_id: string;
  proposed_application_name: string;
  target_users: string;
  requesting_department_id: string;
  origin_branch_ids: string[];
  business_owner_id: string;
  business_pic_id: string;
  desired_date: string;
  urgency: UserPriority | "";
  urgency_reason: string;
  problem: string;
  current_process: string;
  objective: string;
  concept_flow: string;
  business_rules: string;
  expected_outcome: string;
  attachment_names: string[];
  items: RequestFormItem[];
}

export interface PreviewRoutingRule {
  request_type: RequestType;
  origin_department_id: string;
  requesting_department_id: string;
  branch_ids: string[];
  department_approval_required: boolean;
  department_approver_id: string | null;
}

export interface PreviewRoutingPolicy {
  version: string;
  routes: PreviewRoutingRule[];
}

export function emptyRequestForm(): RequestFormDraft {
  return {
    type: "", title: "", application_id: "", proposed_application_name: "", target_users: "",
    requesting_department_id: "", origin_branch_ids: [], business_owner_id: "", business_pic_id: "",
    desired_date: "", urgency: "", urgency_reason: "", problem: "", current_process: "",
    objective: "", concept_flow: "", business_rules: "", expected_outcome: "", attachment_names: [], items: [],
  };
}

export function emptyRequestItem(): RequestFormItem {
  return {
    client_key: crypto.randomUUID(), title: "", description: "", expected_flow: "", business_rules: "",
    expected_output: "", acceptance_criteria: "", user_priority: "", known_dependencies: "",
  };
}
