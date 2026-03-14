$ErrorActionPreference = "Stop"

function Invoke-JsonRequest {
  param(
    [string]$Method,
    [string]$Url,
    [string]$Body = "",
    [hashtable]$Headers = @{}
  )

  $requestArgs = @{
    Uri = $Url
    Method = $Method
    UseBasicParsing = $true
    Headers = $Headers
  }

  if ($Body -ne "") {
    $requestArgs["ContentType"] = "application/json"
    $requestArgs["Body"] = $Body
  }

  try {
    $response = Invoke-WebRequest @requestArgs

    return [PSCustomObject]@{
      status = [int]$response.StatusCode
      body = $response.Content
    }
  } catch {
    $httpResponse = $_.Exception.Response

    if ($null -eq $httpResponse) {
      return [PSCustomObject]@{
        status = 0
        body = $_.Exception.Message
      }
    }

    $reader = New-Object System.IO.StreamReader($httpResponse.GetResponseStream())
    $content = $reader.ReadToEnd()
    $reader.Close()

    return [PSCustomObject]@{
      status = [int]$httpResponse.StatusCode
      body = $content
    }
  }
}

$suffix = Get-Date -Format "yyyyMMddHHmmss"
$email = "report-$suffix@example.com"
$password = "Secret123!"

$registerBody = @{
  fullName = "Report Donor"
  email = $email
  password = $password
  phone = "0771000001"
  nic = "DONOR$suffix"
  role = "donor"
  district = "Colombo"
} | ConvertTo-Json -Compress

$loginBody = @{
  email = $email
  password = $password
} | ConvertTo-Json -Compress

$donorCreateBody = @{
  fullName = "Probe Donor"
  age = 30
  gender = "male"
  district = "Colombo"
  bloodGroup = "O"
  donorType = "living_related"
  healthStatus = "good"
  hlaData = "medium"
  crossmatchStatus = "negative"
  kidneyFunctionStatus = "normal"
  infectionScreeningStatus = "clear"
  consentStatus = $true
  hospitalName = "National Hospital Colombo"
  availabilityStatus = "available"
  phone = "0771000001"
} | ConvertTo-Json -Compress

$donorUpdateBody = @{
  fullName = "Probe Donor"
  age = 31
  gender = "male"
  district = "Colombo"
  bloodGroup = "O"
  donorType = "living_related"
  healthStatus = "excellent"
  hlaData = "high"
  crossmatchStatus = "negative"
  kidneyFunctionStatus = "normal"
  infectionScreeningStatus = "clear"
  consentStatus = $true
  hospitalName = "National Hospital Colombo"
  availabilityStatus = "available"
  phone = "0771000001"
} | ConvertTo-Json -Compress

$recipientBody = @{
  fullName = "Probe Recipient"
  age = 43
  gender = "female"
  district = "Gampaha"
  bloodGroup = "A"
  urgencyLevel = "high"
  hlaData = "high"
  crossmatchStatus = "pending"
  dialysisStatus = "active"
  waitingTimeMonths = 20
  medicalReadinessStatus = "fit"
  hospitalName = "Colombo South Teaching Hospital"
  phone = "0711000002"
} | ConvertTo-Json -Compress

$results = @()

$results += [PSCustomObject]@{
  endpoint = "GET /api/health"
  result = Invoke-JsonRequest -Method "GET" -Url "http://127.0.0.1:4000/api/health"
}

$results += [PSCustomObject]@{
  endpoint = "GET /api/auth/me (no token)"
  result = Invoke-JsonRequest -Method "GET" -Url "http://127.0.0.1:4000/api/auth/me"
}

$registerResult = Invoke-JsonRequest -Method "POST" -Url "http://127.0.0.1:4000/api/auth/register" -Body $registerBody
$results += [PSCustomObject]@{
  endpoint = "POST /api/auth/register"
  result = $registerResult
}

$loginResult = Invoke-JsonRequest -Method "POST" -Url "http://127.0.0.1:4000/api/auth/login" -Body $loginBody
$results += [PSCustomObject]@{
  endpoint = "POST /api/auth/login"
  result = $loginResult
}

$token = ""

if ($registerResult.status -eq 201) {
  try {
    $token = ($registerResult.body | ConvertFrom-Json).token
  } catch {
    $token = ""
  }
}

$authHeaders = @{}

if ($token) {
  $authHeaders["Authorization"] = "Bearer $token"
}

$results += [PSCustomObject]@{
  endpoint = "GET /api/auth/me (registered token)"
  result = Invoke-JsonRequest -Method "GET" -Url "http://127.0.0.1:4000/api/auth/me" -Headers $authHeaders
}

$results += [PSCustomObject]@{
  endpoint = "GET /api/profiles/donor/me (no token)"
  result = Invoke-JsonRequest -Method "GET" -Url "http://127.0.0.1:4000/api/profiles/donor/me"
}

$results += [PSCustomObject]@{
  endpoint = "GET /api/profiles/donor/me (registered token)"
  result = Invoke-JsonRequest -Method "GET" -Url "http://127.0.0.1:4000/api/profiles/donor/me" -Headers $authHeaders
}

$results += [PSCustomObject]@{
  endpoint = "POST /api/profiles/donor/me (registered token)"
  result = Invoke-JsonRequest -Method "POST" -Url "http://127.0.0.1:4000/api/profiles/donor/me" -Headers $authHeaders -Body $donorCreateBody
}

$results += [PSCustomObject]@{
  endpoint = "PUT /api/profiles/donor/me (registered token)"
  result = Invoke-JsonRequest -Method "PUT" -Url "http://127.0.0.1:4000/api/profiles/donor/me" -Headers $authHeaders -Body $donorUpdateBody
}

$results += [PSCustomObject]@{
  endpoint = "GET /api/profiles/recipient/me (donor token)"
  result = Invoke-JsonRequest -Method "GET" -Url "http://127.0.0.1:4000/api/profiles/recipient/me" -Headers $authHeaders
}

$results += [PSCustomObject]@{
  endpoint = "POST /api/profiles/recipient/me (donor token)"
  result = Invoke-JsonRequest -Method "POST" -Url "http://127.0.0.1:4000/api/profiles/recipient/me" -Headers $authHeaders -Body $recipientBody
}

$results += [PSCustomObject]@{
  endpoint = "PUT /api/profiles/recipient/me (donor token)"
  result = Invoke-JsonRequest -Method "PUT" -Url "http://127.0.0.1:4000/api/profiles/recipient/me" -Headers $authHeaders -Body $recipientBody
}

$results += [PSCustomObject]@{
  endpoint = "POST /api/matches/generate (no token)"
  result = Invoke-JsonRequest -Method "POST" -Url "http://127.0.0.1:4000/api/matches/generate"
}

$results += [PSCustomObject]@{
  endpoint = "POST /api/matches/generate (registered token)"
  result = Invoke-JsonRequest -Method "POST" -Url "http://127.0.0.1:4000/api/matches/generate" -Headers $authHeaders
}

$results += [PSCustomObject]@{
  endpoint = "GET /api/matches/me (registered token)"
  result = Invoke-JsonRequest -Method "GET" -Url "http://127.0.0.1:4000/api/matches/me" -Headers $authHeaders
}

$results += [PSCustomObject]@{
  endpoint = "GET /api/admin/matches"
  result = Invoke-JsonRequest -Method "GET" -Url "http://127.0.0.1:4000/api/admin/matches"
}

$results | ConvertTo-Json -Depth 8
