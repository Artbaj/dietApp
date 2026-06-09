import React, { useState } from "react";
import {
  Box,
  VStack,
  Text,
  Heading,
  Input,
  Select,
  Button,
  SimpleGrid,
  FormControl,
  FormLabel,
  Container,
  useToast,
} from "@chakra-ui/react";
import { motion } from "framer-motion";

const MotionBox = motion(Box);

const RegisterForm = () => {
  const toast = useToast();

  // Stan formularza
  const [formData, setFormData] = useState({
    nickname: "",
    password: "",
    weight_kg: "",
    height_cm: "",
    sex: "male",
    birth_date: "",
    activity_level: "sedentary",
    goal: "maintain",
  });

  // 1. UNIWERSALNA FUNKCJA OBSŁUGI ZMIAN
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // 2. FUNKCJA ZAPISU (ZAPYTANIE DO API)
  const handleSave = async () => {
    try {
      const res = await fetch("http://localhost:8000/users/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          weight_kg: parseFloat(formData.weight_kg),
          height_cm: parseFloat(formData.height_cm),
        }),
      });

      if (!res.ok) throw new Error("Błąd rejestracji");

      toast({
        title: "Konto utworzone!",
        status: "success",
        duration: 2000,
        position: "top",
      });
      window.location.href = "/";
    } catch (e) {
      toast({
        title: "Błąd rejestracji",
        status: "error",
        duration: 3000,
        position: "top",
      });
    }
  };

  // Style tła i glassmorphismu (zostają bez zmian)
  const fullscreenBg = {
    background: `
      radial-gradient(ellipse at 50% 50%, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0) 100%), 
      radial-gradient(ellipse at 70% 60%, #c3e060 0%, rgba(195, 224, 96, 0) 90%), 
      radial-gradient(ellipse at 30% 30%, #c3e060 0%, rgba(195, 224, 96, 0) 60%), 
      radial-gradient(ellipse at bottom left, #00a3cb 0%, rgba(0, 163, 203, 0) 70%), 
      linear-gradient(135deg, rgba(18, 46, 119, 0) 0%, rgba(18, 46, 119, 0) 75%, #122e77 100%), 
      linear-gradient(to right, #625793 0%, #d55d64 35%, #e49129 65%, #c0671c 100%)
    `,
    backgroundBlendMode: "lighten,saturation,screen,color,color-dodge,multiply",
  };

  const glassVariant = {
    bg: "rgba(0, 0, 0, 0.25)",
    backdropFilter: "blur(20px) saturate(160%)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    borderRadius: "32px",
  };

  const inputStyle = {
    bg: "rgba(255, 255, 255, 0.05)",
    border: "1px solid rgba(255, 255, 255, 0.1)",
    color: "white",
    _focus: { borderColor: "#00E5FF", bg: "rgba(0,0,0,0.3)" },
  };

  return (
    <Box
      minH="100vh"
      w="100%"
      position="relative"
      bg="#0f0c292a"
      overflowX="hidden"
    >
      {/* TŁO ANIMOWANE */}
      <MotionBox
        position="fixed"
        top="0"
        left="0"
        right="0"
        bottom="0"
        zIndex={0}
        {...fullscreenBg}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.7, 0.9, 0.7],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
      />

      {/* ZAWARTOŚĆ FORMULARZA */}
      <Container maxW="container.sm" py={20} position="relative" zIndex={1}>
        <MotionBox
          {...glassVariant}
          p={10}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <VStack spacing={8} align="stretch">
            <Box textAlign="center">
              <Text
                fontSize="10px"
                fontWeight="900"
                color="whiteAlpha.600"
                letterSpacing="4px"
              >
                GET STARTED
              </Text>
              <Heading color="white" size="xl" fontWeight="900" mt={2}>
                CREATE PROFILE
              </Heading>
            </Box>

            <form onSubmit={(e) => e.preventDefault()}>
              <VStack spacing={5}>

                <FormControl isRequired>
                  <FormLabel fontSize="xs" fontWeight="900" color="whiteAlpha.700">
                    NICKNAME
                  </FormLabel>
                  <Input
                    name="nickname"
                    placeholder="franek123"
                    {...inputStyle}
                    value={formData.nickname}
                    onChange={handleChange}
                  />
                </FormControl>

                <FormControl isRequired>
                  <FormLabel fontSize="xs" fontWeight="900" color="whiteAlpha.700">
                    PASSWORD
                  </FormLabel>
                  <Input
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    {...inputStyle}
                    value={formData.password}
                    onChange={handleChange}
                  />
                </FormControl>

                <SimpleGrid columns={3} spacing={4} w="full">
                  <FormControl>
                    <FormLabel fontSize="xs" fontWeight="900" color="whiteAlpha.700">
                      HEIGHT
                    </FormLabel>
                    <Input
                      name="height_cm"
                      placeholder="180"
                      {...inputStyle}
                      value={formData.height_cm}
                      onChange={handleChange}
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel fontSize="xs" fontWeight="900" color="whiteAlpha.700">
                      WEIGHT
                    </FormLabel>
                    <Input
                      name="weight_kg"
                      placeholder="75"
                      {...inputStyle}
                      value={formData.weight_kg}
                      onChange={handleChange}
                    />
                  </FormControl>

                  <FormControl>
                    <FormLabel fontSize="xs" fontWeight="900" color="whiteAlpha.700">
                      GENDER
                    </FormLabel>
                    <Select
                      name="sex"
                      {...inputStyle}
                      sx={{ "> option": { bg: "gray.800" } }}
                      value={formData.sex}
                      onChange={handleChange}
                    >
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                    </Select>
                  </FormControl>
                </SimpleGrid>

                <Box w="full" pt={4}>
                  <FormControl isRequired mb={4}>
                    <FormLabel fontSize="xs" fontWeight="900" color="whiteAlpha.700">
                      BIRTH DATE
                    </FormLabel>
                    <Input
                      name="birth_date"
                      type="date"
                      {...inputStyle}
                      value={formData.birth_date}
                      onChange={handleChange}
                    />
                  </FormControl>

                  <FormControl isRequired mb={4}>
                    <FormLabel fontSize="xs" fontWeight="900" color="whiteAlpha.700">
                      ACTIVITY LEVEL
                    </FormLabel>
                    <Select
                      name="activity_level"
                      {...inputStyle}
                      sx={{ "> option": { bg: "gray.800" } }}
                      value={formData.activity_level}
                      onChange={handleChange}
                    >
                      <option value="sedentary">Sedentary</option>
                      <option value="light">Light</option>
                      <option value="moderate">Moderate</option>
                      <option value="active">Active</option>
                      <option value="very_active">Very Active</option>
                    </Select>
                  </FormControl>

                  <FormControl isRequired>
                    <FormLabel fontSize="xs" fontWeight="900" color="whiteAlpha.700">
                      GOAL
                    </FormLabel>
                    <Select
                      name="goal"
                      {...inputStyle}
                      sx={{ "> option": { bg: "gray.800" } }}
                      value={formData.goal}
                      onChange={handleChange}
                    >
                      <option value="loss">Weight Loss</option>
                      <option value="maintain">Maintain</option>
                      <option value="gain">Weight Gain</option>
                    </Select>
                  </FormControl>
                </Box>

                <Button
                  w="full"
                  h="60px"
                  bg="white"
                  color="black"
                  borderRadius="20px"
                  fontWeight="900"
                  fontSize="sm"
                  onClick={handleSave}
                  _hover={{
                    transform: "translateY(-2px)",
                    boxShadow: "0 10px 20px rgba(0,0,0,0.2)",
                  }}
                  _active={{
                    backgroundColor: "transparent",
                  }}
                >
                  SAVE PROFILE & START
                </Button>
              </VStack>
            </form>
          </VStack>
        </MotionBox>
      </Container>
    </Box>
  );
};

export default RegisterForm;